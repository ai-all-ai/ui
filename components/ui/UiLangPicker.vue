<script setup lang="ts" generic="T extends Language">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { languageName, languageShort } from '@ai.all/ui/languages';

// Languages of the site: the open ones are links to this same page, the announced ones (`soon`) are only named.
// Two menus in one: `view="short"` has the code on the button and the names of the open languages; `view="full"` adds the
// codes, a tick, the announced languages (`soon`), a line under a name (`note`) and a heading, in two columns when there are
// many. `inline` shows either in place, for a menu on a phone or a footer: the short one is then a row of codes, ES EN UA.
// It is a <details>, so it opens without JavaScript. With one language there is nothing to choose and nothing is shown.
// `flag` from @ai.all/ui/flags draws small flags; another sign goes in the slot #sign, other words above in #head.
export interface Language {
  code: string;
  name?: string; // in its own words; known for 32 languages
  short?: string; // shown instead of the code
  href?: string; // this page in that language
  soon?: boolean;
  note?: string; // under the name: "Home page only"
}
const props = withDefaults(
  defineProps<{
    languages: readonly T[];
    current: string;
    view?: 'short' | 'full';
    label?: string;
    soonLabel?: string;
    inline?: boolean;
    fullName?: boolean; // the button says "English", not "EN"
    onDark?: boolean;
    flag?: (code: string) => string | undefined;
    up?: boolean; // the list opens upwards, for a footer
    go?: (to: string) => unknown; // the router of the site: `navigateTo` in Nuxt; without it links load a page
  }>(),
  {
    view: 'short',
    label: 'Language',
    soonLabel: 'Coming soon',
    inline: false,
    fullName: false,
    onDark: false,
    flag: undefined,
    up: false,
    go: undefined,
  },
);
const emit = defineEmits<{ choose: [language: T] }>();
const root = ref<HTMLElement | null>(null);
const full = computed(() => props.view === 'full');
const row = computed(() => props.inline && !full.value); // the codes side by side
const panel = ref<HTMLElement | null>(null);
const open = ref(false);
const fromStart = ref(false); // the panel grows to the other side when it would leave the window
const ready = computed(() => props.languages.filter((x) => !x.soon && (x.href || isNow(x))));
const soon = computed(() => props.languages.filter((x) => x.soon));
const now = computed(() => props.languages.find(isNow));
const isNow = (x: Language) => x.code === props.current;
const short = (x: Language) => x.short ?? languageShort(x.code);
const nameOf = (x: Language) => x.name ?? languageName(x.code);

const onToggle = async (event: Event) => {
  open.value = (event.target as HTMLDetailsElement).open;
  fromStart.value = false;
  if (!open.value) return;
  await nextTick();
  fromStart.value = (panel.value?.getBoundingClientRect().left ?? 0) < 0;
};
// The element itself is asked and closed: it opens at once, `toggle` follows a moment later.
const shut = () => {
  open.value = false;
  if (root.value && !props.inline) (root.value as HTMLDetailsElement).open = false;
};
const close = (event: Event) => {
  if (!root.value?.contains(event.target as Node)) shut();
};
const escape = (event: KeyboardEvent) => {
  if (!(root.value as HTMLDetailsElement | null)?.open) return;
  event.stopPropagation();
  shut();
  root.value?.querySelector('summary')?.focus();
};
const choose = (event: MouseEvent, language: T) => {
  if (isNow(language)) return;
  if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  shut();
  emit('choose', language);
  if (!props.go || !language.href) return;
  event.preventDefault();
  void props.go(language.href);
};
onMounted(() => {
  document.addEventListener('pointerdown', close);
  document.addEventListener('focusin', close);
});
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', close);
  document.removeEventListener('focusin', close);
});
</script>

<template>
  <component
    :is="inline ? 'div' : 'details'"
    v-if="languages.length > 1"
    ref="root"
    class="lang-picker"
    :class="{
      '-inline': inline && !row,
      '-row': row,
      '-full': full,
      '-up': up,
      '-from-start': fromStart,
      '-on-dark': onDark,
      '-long': full && languages.length > 9,
    }"
    :open="inline ? undefined : open"
    @toggle="onToggle"
    @keydown.esc="escape"
  >
    <summary v-if="!inline" class="current">
      <span class="sr">{{ label }}: </span>
      <slot v-if="now" name="sign" :language="now">
        <img
          v-if="flag?.(now.code)"
          class="flag"
          :src="flag(now.code)"
          alt=""
          width="24"
          height="17"
        />
      </slot>
      <span :lang="fullName ? current : undefined">{{
        now ? (fullName ? nameOf(now) : short(now)) : label
      }}</span>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6" /></svg>
    </summary>
    <div ref="panel" class="panel" role="group" :aria-label="label">
      <div v-if="full" class="head">
        <slot name="head"
          ><b>{{ label }}</b></slot
        >
      </div>
      <ul class="list">
        <li v-for="x in ready" :key="x.code">
          <component
            :is="isNow(x) ? 'span' : 'a'"
            class="language"
            :href="isNow(x) ? undefined : x.href"
            :hreflang="isNow(x) ? undefined : x.code"
            :lang="x.code"
            :aria-current="isNow(x) ? 'true' : undefined"
            @click="choose($event, x)"
          >
            <slot name="sign" :language="x">
              <img
                v-if="flag?.(x.code)"
                class="flag"
                :src="flag(x.code)"
                alt=""
                width="24"
                height="17"
              />
            </slot>
            <span v-if="!row" class="name"
              >{{ nameOf(x) }}<span v-if="full && x.note" class="note">{{ x.note }}</span></span
            >
            <abbr v-else :title="nameOf(x)" class="code">{{ short(x) }}</abbr>
            <small v-if="full" aria-hidden="true">{{ short(x) }}</small>
            <svg v-if="isNow(x) && full" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </component>
        </li>
      </ul>
      <template v-if="full && soon.length">
        <p class="soon">{{ soonLabel }}</p>
        <ul class="list">
          <li v-for="x in soon" :key="x.code">
            <span class="language -soon" :lang="x.code">
              <slot name="sign" :language="x">
                <img
                  v-if="flag?.(x.code)"
                  class="flag"
                  :src="flag(x.code)"
                  alt=""
                  width="24"
                  height="17"
                />
              </slot>
              <span class="name">{{ nameOf(x) }}</span>
              <small aria-hidden="true">{{ short(x) }}</small>
            </span>
          </li>
        </ul>
      </template>
    </div>
  </component>
</template>

<style scoped>
.lang-picker {
  position: relative;
  width: fit-content;
  margin: 0;
  padding: 0;
  border: 0;
  background: none;
  font-size: var(--text-base);
  & > .current {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    min-height: var(--control-height);
    margin: 0;
    padding-inline: var(--space-2);
    border-radius: var(--radius-md);
    font-weight: 600;
    list-style: none;
    cursor: pointer;
  }
  & > .current::-webkit-details-marker {
    display: none;
  }
  & > .current:hover {
    background: var(--color-accent-soft);
  }
  & > .current > .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  & > .current > svg {
    width: 1em;
    height: 1em;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
  }
  &[open] > .current > svg {
    rotate: 180deg;
  }
  &:not(.-inline, .-row) > .panel {
    position: absolute;
    z-index: var(--lang-z, 30);
    inset: calc(100% + var(--space-1)) 0 auto auto;
    width: max-content;
    min-width: 14rem;
    max-width: calc(100vw - 2 * var(--space-4));
    max-height: min(32rem, 75dvh);
    overflow-y: auto;
    padding: var(--space-2);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
    color: var(--color-ink);
    box-shadow: var(--shadow-modal);
  }
  &.-up:not(.-inline, .-row) > .panel {
    inset: auto 0 calc(100% + var(--space-1)) auto;
  }
  &.-from-start:not(.-inline, .-row) > .panel {
    inset-inline: 0 auto;
  }
  &.-inline {
    width: 100%;
  }
  &.-row .list {
    display: flex;
    flex-wrap: wrap;
  }
  &.-row .language {
    padding-inline: var(--space-2);
  }
  &.-row .language > .code {
    text-decoration: none;
  }
  &.-row .language[aria-current] > .code {
    text-decoration: underline;
    text-underline-offset: 0.35em;
  }
  /* many languages: two columns where there is room */
  &.-long:not(.-inline) > .panel {
    width: min(27rem, calc(100vw - 2 * var(--space-4)));
  }
  &.-long .list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 11rem), 1fr));
    column-gap: var(--space-2);
  }
  &.-on-dark {
    --focus-ring: var(--color-inverse-ink);
    color: var(--color-inverse-ink);
  }
  &.-on-dark > .current:hover,
  &.-on-dark:is(.-inline, .-row) a.language:hover {
    background: var(--color-inverse-soft);
  }
  &.-on-dark:is(.-inline, .-row) :is(small, .note, .-soon) {
    color: var(--color-inverse-ink-600);
  }
  & .head {
    padding: var(--space-2) var(--space-3);
  }
  & .flag {
    flex: none;
    width: 1.5rem;
    height: auto;
    box-shadow: 0 0 0 1px var(--color-line-strong);
  }
  & .note {
    display: block;
    color: var(--color-ink-600);
    font-size: var(--text-xs);
    font-weight: 400;
  }
  & .language > svg {
    flex: none;
    width: 1.1em;
    height: 1.1em;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
  }
  & .list {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  & .language {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    min-height: var(--control-height);
    padding-inline: var(--space-3);
    border-radius: var(--radius-md);
    color: inherit;
    text-decoration: none;
  }
  & a.language:hover {
    background: var(--color-accent-soft);
  }
  & .language[aria-current] {
    font-weight: 700;
  }
  & .language > small {
    margin-inline-start: auto;
    padding-inline-start: var(--space-4);
    color: var(--color-ink-600);
    font-size: var(--text-xs);
  }
  & .language.-soon {
    min-height: var(--control-height-small);
    color: var(--color-ink-600);
  }
  & .soon {
    margin: var(--space-2) 0 0;
    padding: var(--space-2) var(--space-3) 0;
    border-top: 1px solid var(--color-line);
    font-size: var(--text-sm);
    font-weight: 600;
  }
  & :is(.current, .language):focus-visible {
    outline: 2px solid var(--focus-ring);
    outline-offset: -2px;
  }
}
</style>
