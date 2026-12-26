<script setup lang="ts" generic="T extends SearchEntry & { to: string; hint?: string }">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId } from 'vue';
import type { SearchEntry } from '@ai.all/ui/search';
import { searchEntries, smallWords } from '@ai.all/ui/search';

// Search over a list the site gives: results as you type, accents, plurals and one mistyped letter forgiven.
// `collapsed` is the header version: a magnifier that turns the header row into the field. The row needs
// `position: relative`; the field covers it and the results hang below. Without JavaScript the magnifier or the
// form leads to `action`, the search page of the site (?q=).
const props = withDefaults(
  defineProps<{
    entries: readonly T[];
    label?: string;
    placeholder?: string;
    action?: string;
    collapsed?: boolean;
    limit?: number;
    locale?: string; // small words of this language do not have to match
    go?: (to: string) => unknown; // the router of the site: `navigateTo` in Nuxt; without it links load a page
    closeLabel?: string;
    emptyLabel?: string;
    countLabel?: (count: number) => string;
  }>(),
  {
    label: 'Search',
    placeholder: undefined,
    action: undefined,
    collapsed: false,
    limit: 8,
    locale: undefined,
    go: undefined,
    closeLabel: 'Close search',
    emptyLabel: 'Nothing found',
    countLabel: (count: number) => `${count} ${count === 1 ? 'result' : 'results'}`,
  },
);
const emit = defineEmits<{ select: [entry: T] }>();
const query = defineModel<string>({ default: '' });

const uid = useId();
const root = ref<HTMLElement | null>(null);
const input = ref<HTMLInputElement | null>(null);
const opener = ref<HTMLElement | null>(null);
const open = ref(false);
const shown = ref(false); // the results, closed by a click outside until the next letter
const asked = computed(() => query.value.trim().length > 1);
const found = computed(() =>
  asked.value
    ? searchEntries(props.entries, query.value, {
        skip: smallWords[(props.locale ?? '').slice(0, 2)],
      })
    : [],
);
const status = computed(() => {
  if (!asked.value) return '';
  return found.value.length ? props.countLabel(found.value.length) : props.emptyLabel;
});

const start = async () => {
  open.value = true;
  await nextTick();
  input.value?.focus();
};
const close = async (back = true) => {
  shown.value = false;
  if (!props.collapsed || !open.value) return;
  open.value = false;
  query.value = '';
  await nextTick();
  if (back) opener.value?.focus();
};
const choose = (entry: T, event?: MouseEvent) => {
  // a new tab or a download is the browser's business
  if (event && (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey))
    return;
  emit('select', entry);
  if (props.go) {
    event?.preventDefault();
    void props.go(entry.to);
  } else if (!event) location.assign(entry.to);
  void close(false);
};
const submit = (event: Event) => {
  const [first] = found.value;
  if (first || !props.action) event.preventDefault();
  if (first) choose(first);
};
const escape = (event: KeyboardEvent) => {
  if (!open.value && !(shown.value && asked.value)) return;
  event.stopPropagation();
  event.preventDefault(); // Escape in a search field also empties it
  void close();
};
// Arrow keys go through the results; up from the first one is the field again
const move = (event: KeyboardEvent) => {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (!step || !shown.value || !found.value.length) return;
  event.preventDefault();
  const stops = [...root.value!.querySelectorAll<HTMLElement>('.query, .result')];
  const next = stops.indexOf(document.activeElement as HTMLElement) + step;
  stops[Math.max(0, Math.min(stops.length - 1, next))]?.focus();
};
const outside = (event: Event) => {
  if (!root.value?.contains(event.target as Node)) void close(false);
};
onMounted(() => {
  document.addEventListener('pointerdown', outside);
  document.addEventListener('focusin', outside);
});
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', outside);
  document.removeEventListener('focusin', outside);
});
</script>

<template>
  <div
    ref="root"
    class="site-search"
    :class="{ '-collapsed': collapsed, '-open': open }"
    @keydown.esc="escape"
    @keydown="move"
  >
    <component
      :is="action ? 'a' : 'button'"
      v-if="collapsed && !open"
      ref="opener"
      class="opener"
      :href="action"
      :type="action ? undefined : 'button'"
      :role="action ? 'button' : undefined"
      :aria-label="label"
      aria-expanded="false"
      @click.prevent="start"
      @keydown.space.prevent="start"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M10.5 17a6.5 6.5 0 100-13 6.5 6.5 0 000 13zM15.5 15.5L20 20" />
      </svg>
    </component>
    <form v-else class="form" role="search" :action="action" @submit="submit">
      <input
        ref="input"
        v-model="query"
        class="query"
        type="search"
        name="q"
        autocomplete="off"
        :aria-label="label"
        :aria-controls="`${uid}-results`"
        :placeholder="placeholder ?? label"
        @input="shown = true"
        @focus="shown = true"
      />
      <button
        v-if="collapsed"
        class="opener"
        type="button"
        :aria-label="closeLabel"
        @click="close()"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
      <div :id="`${uid}-results`" class="results" :class="{ '-shown': shown && asked }">
        <p class="status" role="status">{{ status }}</p>
        <ul v-if="found.length" class="list">
          <li v-for="entry in found.slice(0, limit)" :key="`${entry.to} ${entry.title}`">
            <a class="result" :href="entry.to" @click="choose(entry, $event)">
              <slot name="result" :entry="entry">
                <b class="name">{{ entry.title }}</b>
                <small v-if="entry.hint" class="hint">{{ entry.hint }}</small>
              </slot>
            </a>
          </li>
        </ul>
      </div>
    </form>
  </div>
</template>

<style scoped>
.site-search {
  position: relative;
  min-width: 0;
  & .opener {
    display: grid;
    flex: none;
    width: var(--control-height);
    height: var(--control-height);
    place-items: center;
    padding: 0;
    border: 0;
    border-radius: var(--radius-pill);
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  & .opener:hover {
    background: var(--color-accent-soft);
  }
  & .opener > svg {
    width: var(--icon-size);
    height: var(--icon-size);
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
  }
  & > .form {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    margin: 0;
  }
  & > .form > .query {
    flex: 1;
    min-width: 0;
    height: var(--control-height);
    margin: 0;
    padding: 0 var(--space-4);
    border: 1px solid var(--color-line-strong);
    border-radius: var(--radius-pill);
    background: var(--color-surface);
    color: var(--color-ink);
    font: inherit;
    font-size: var(--control-font);
  }
  & > .form > .query::placeholder {
    color: var(--control-placeholder);
  }
  & > .form > .results {
    position: absolute;
    z-index: 1;
    inset: calc(100% + var(--space-1)) 0 auto;
    max-height: min(32rem, 70dvh);
    overflow-y: auto;
    padding: var(--space-3);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
    color: var(--color-ink);
    box-shadow: var(--shadow-modal);
  }
  /* hidden from sight only: the count is announced from an element that is always there */
  & > .form > .results:not(.-shown) {
    width: 1px;
    height: 1px;
    overflow: hidden;
    padding: 0;
    clip-path: inset(50%);
  }
  & .status {
    margin: 0;
    padding-inline: var(--space-2);
    color: var(--color-ink-600);
    font-size: var(--text-sm);
  }
  & .list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr));
    column-gap: var(--grid-gutter);
    margin: var(--space-1) 0 0;
    padding: 0;
    list-style: none;
  }
  & .result {
    display: grid;
    align-content: center;
    min-height: var(--control-height);
    padding: var(--space-2);
    border-radius: var(--radius-md);
    color: inherit;
    text-decoration: none;
  }
  & .result:is(:hover, :focus-visible) {
    background: var(--color-accent-soft);
  }
  & .result > .hint {
    color: var(--color-ink-600);
    font-size: var(--text-sm);
  }
  & :is(.opener, .query, .result):focus-visible {
    outline: 2px solid var(--focus-ring);
    outline-offset: 2px;
  }
  & .result:focus-visible {
    outline-offset: -2px;
  }
  /* the header has its own close button */
  &.-collapsed .query::-webkit-search-cancel-button {
    display: none;
  }
  /* In a header: the field takes the whole row, whose container is `position: relative` */
  &.-collapsed {
    position: static;
  }
  &.-collapsed.-open > .form {
    position: absolute;
    z-index: 2;
    inset: 0;
    padding-inline: var(--search-pad, 0);
    background: var(--color-paper);
    color: var(--color-ink);
    animation: search-open 180ms ease;
  }
  @media (prefers-reduced-motion: reduce) {
    &.-collapsed.-open > .form {
      animation: none;
    }
  }
}
@keyframes search-open {
  from {
    opacity: 0;
  }
}
</style>
