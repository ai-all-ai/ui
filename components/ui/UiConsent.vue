<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import UiButton from './UiButton.vue';
import UiSwitch from './UiSwitch.vue';

// Cookie consent: a bar at the bottom of the page, shown until the visitor chooses. Reject, settings and accept
// have the same weight; every category starts off. It does not block the page and does not take focus by itself.
// The choice is kept in localStorage under `storageKey` as { analytics: false, …, v, at, locale }.
// `@consent` gives that object after a choice and on every page load with a stored one: load scripts from it.
// Nothing is loaded or blocked here. `v-model:open` shows the settings again ("Cookie settings" in the footer).
// The default slot is the text with the link to the cookie policy.
type Consent = Record<string, boolean | string | number> & {
  v: number;
  at: string;
  locale: string;
};
const props = withDefaults(
  defineProps<{
    title: string;
    categories: { id: string; label: string; text?: string }[];
    version?: number; // raise it when categories, vendors or purposes change: the visitor is asked again
    maxAgeDays?: number; // ask again after this many days
    storageKey?: string;
    locale?: string;
    acceptLabel?: string;
    rejectLabel?: string;
    withdrawLabel?: string;
    settingsLabel?: string;
    saveLabel?: string;
    necessaryLabel?: string;
    necessaryText?: string;
  }>(),
  {
    version: 1,
    maxAgeDays: undefined,
    storageKey: 'ui-consent',
    locale: undefined,
    acceptLabel: 'Accept all',
    rejectLabel: 'Reject all',
    withdrawLabel: 'Withdraw consent',
    settingsLabel: 'Settings',
    saveLabel: 'Save choice',
    necessaryLabel: 'Necessary',
    necessaryText: undefined,
  },
);
const emit = defineEmits<{ consent: [choice: Consent] }>();
const open = defineModel<boolean>('open', { default: false });

const root = ref<HTMLElement | null>(null);
const view = ref<'' | 'ask' | 'settings'>('');
const chosen = ref<Record<string, boolean>>({});
const titleId = useId();
let current: Consent | undefined;
let opener: HTMLElement | null = null;
let observer: ResizeObserver | undefined;

const read = (): Consent | undefined => {
  try {
    const saved = JSON.parse(localStorage.getItem(props.storageKey) ?? 'null') as Consent | null;
    if (saved?.v !== props.version) return undefined;
    const age = Date.now() - Date.parse(saved.at);
    if (!(age <= (props.maxAgeDays ?? Infinity) * 864e5)) return undefined;
    return saved;
  } catch {
    return undefined; // storage is blocked or the value is broken: ask
  }
};
const showSettings = async () => {
  chosen.value = Object.fromEntries(props.categories.map(({ id }) => [id, current?.[id] === true]));
  view.value = 'settings';
  await nextTick();
  root.value?.focus();
};
const close = () => {
  view.value = '';
  open.value = false;
  if (opener?.isConnected) opener.focus();
  opener = null;
};
const save = (allowed: (id: string) => boolean) => {
  current = {
    ...Object.fromEntries(props.categories.map(({ id }) => [id, allowed(id)])),
    v: props.version,
    at: new Date().toISOString(),
    locale: props.locale ?? document.documentElement.lang,
  };
  try {
    localStorage.setItem(props.storageKey, JSON.stringify(current));
  } catch {
    // storage is blocked: the choice holds for this page
  }
  close();
  emit('consent', current);
};
const withdraw = () => {
  try {
    localStorage.removeItem(props.storageKey);
  } catch {
    // blocked storage: the choice still applies for this page
  }
  current = {
    ...Object.fromEntries(props.categories.map(({ id }) => [id, false])),
    v: props.version,
    at: new Date().toISOString(),
    locale: props.locale ?? document.documentElement.lang,
  };
  chosen.value = Object.fromEntries(props.categories.map(({ id }) => [id, false]));
  close();
  emit('consent', current);
};
// Leaving without a choice is a reject; with an earlier choice, nothing changes.
const leave = () => (current ? close() : save(() => false));

// The bar covers the bottom of the page: reserve its height and room for a focus ring, so a focused element is never hidden behind it.
const reserve = (height = '') => {
  document.documentElement.style.scrollPaddingBottom = height;
  document.documentElement.style.paddingBottom = height;
};
watch(
  root,
  (el) => {
    observer?.disconnect();
    if (!el) return reserve();
    observer = new ResizeObserver(() =>
      reserve(`${Math.ceil(el.getBoundingClientRect().height) + 8}px`),
    );
    observer.observe(el);
  },
  { flush: 'post' },
);
const onOpen = (value: boolean) => {
  if (value) {
    opener = document.activeElement as HTMLElement | null;
    void showSettings();
  } else if (view.value === 'settings') leave();
};
watch(open, onOpen);
onMounted(() => {
  current = read();
  if (current) emit('consent', current);
  else view.value = 'ask';
  if (open.value) onOpen(true);
});
onBeforeUnmount(() => {
  if (!root.value) return;
  observer?.disconnect();
  reserve();
});
</script>

<template>
  <section
    v-if="view"
    ref="root"
    class="consent"
    data-consent="banner"
    tabindex="-1"
    :aria-labelledby="titleId"
    @keydown.esc="leave"
  >
    <div class="panel">
      <h2 :id="titleId" class="title">{{ title }}</h2>
      <div class="text"><slot /></div>
      <ul v-if="view === 'settings'" class="list">
        <li class="item">
          <UiSwitch :model-value="true" :label="necessaryLabel" disabled />
          <p v-if="necessaryText" class="note">{{ necessaryText }}</p>
        </li>
        <li v-for="c in categories" :key="c.id" class="item">
          <UiSwitch v-model="chosen[c.id]" :label="c.label" :name="c.id" />
          <p v-if="c.text" class="note">{{ c.text }}</p>
        </li>
      </ul>
      <div class="actions">
        <UiButton data-consent="reject" @click="save(() => false)">{{ rejectLabel }}</UiButton>
        <UiButton v-if="view === 'ask'" data-consent="settings" @click="showSettings">{{
          settingsLabel
        }}</UiButton>
        <template v-else>
          <UiButton
            data-consent="withdraw"
            data-ds7-consent="withdraw"
            variant="outline"
            @click="withdraw"
            >{{ withdrawLabel }}</UiButton
          >
          <UiButton data-consent="save" @click="save((id) => chosen[id] === true)">{{
            saveLabel
          }}</UiButton>
        </template>
        <UiButton data-consent="accept" @click="save(() => true)">{{ acceptLabel }}</UiButton>
      </div>
    </div>
  </section>
</template>

<style scoped>
.consent {
  position: fixed;
  inset: auto 0 0;
  z-index: var(--consent-z, 900);
  box-sizing: border-box;
  max-height: 85dvh;
  overflow-y: auto;
  padding: var(--space-4) var(--page-gutter, var(--space-4));
  border-top: 1px solid var(--color-line);
  background: var(--color-surface);
  color: var(--color-ink);
  box-shadow: var(--shadow-modal);
  &:focus-visible {
    outline: 2px solid var(--focus-ring);
    outline-offset: -2px;
  }
  & > .panel {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-3);
    max-width: var(--content-width, 72rem);
    margin-inline: auto;
  }
  & > .panel > .title {
    margin: 0;
    font-size: var(--text-2xl);
  }
  & > .panel > .text {
    max-width: 70ch;
    color: var(--color-ink-700);
    font-size: var(--text-sm);
  }
  & > .panel > .list {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr));
    gap: var(--space-4);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  & > .panel > .list > .item {
    margin: 0;
  }
  & > .panel > .list > .item > .note {
    margin: var(--space-1) 0 0;
    color: var(--color-ink-600);
    font-size: var(--text-sm);
  }
  /* All three in one row or, below 28rem, all three stacked: no button gets a better place. */
  & > .panel > .actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    max-width: 40rem;
  }
  & > .panel > .actions > * {
    flex: 1 1 max(8rem, (28rem - 100%) * 999);
    max-width: 100%;
  }
}
</style>
