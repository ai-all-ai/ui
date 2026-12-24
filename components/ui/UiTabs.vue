<script setup lang="ts">
import { computed, nextTick, ref, useId } from 'vue';

// Tabs: switch between views of one block. Underline (a line under the active tab) or pill
// (a track with a filled active tab); small or medium; `onDark`. Arrow keys, Home and End move between tabs; without a selected tab the first one takes focus. Panels stay with the
// page: give each panel id="<idPrefix>-<tab id>" (pass idPrefix) and role="tabpanel". -hover/-focus force a state for the brandbook.
const props = withDefaults(
  defineProps<{
    tabs: { id: string; label: string }[];
    label: string;
    variant?: 'underline' | 'pill';
    size?: 'small' | 'md';
    onDark?: boolean;
    idPrefix?: string;
  }>(),
  { variant: 'underline', size: 'md', onDark: false, idPrefix: undefined },
);
const model = defineModel<string>({ default: '' });
const autoId = useId();
const prefix = computed(() => props.idPrefix ?? autoId);
const list = ref<HTMLElement | null>(null);
const current = computed(() =>
  Math.max(
    0,
    props.tabs.findIndex((t) => t.id === model.value),
  ),
);
const select = (index: number) => {
  const next = props.tabs[(index + props.tabs.length) % props.tabs.length];
  if (!next) return;
  model.value = next.id;
  nextTick(() => list.value?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus());
};
</script>

<template>
  <div
    ref="list"
    class="tabs"
    :class="[
      variant === 'underline' ? '' : `-${variant}`,
      { '-small': size === 'small', '-on-dark': onDark },
    ]"
    role="tablist"
    :aria-label="label"
    @keydown.right.prevent="select(current + 1)"
    @keydown.left.prevent="select(current - 1)"
    @keydown.home.prevent="select(0)"
    @keydown.end.prevent="select(-1)"
  >
    <button
      v-for="(t, i) in tabs"
      :id="`${prefix}-tab-${t.id}`"
      :key="t.id"
      type="button"
      role="tab"
      class="tab"
      :aria-selected="model === t.id"
      :aria-controls="`${prefix}-${t.id}`"
      :tabindex="i === current ? 0 : -1"
      @click="model = t.id"
    >
      {{ t.label }}
    </button>
  </div>
</template>

<style scoped>
.tabs {
  display: flex;
  max-width: 100%;
  overflow-x: auto;
  scrollbar-width: none;
}
.tabs {
  &.-on-dark {
    --tabs-ink: var(--color-inverse-ink);
    --tabs-muted: var(--color-inverse-ink-600);
    --tabs-line: var(--color-inverse-line);
    --tabs-on-bg: var(--color-inverse-ink);
    --tabs-on-ink: var(--color-inverse);
    --tabs-track: var(--color-inverse-soft);
  }
  & > .tab {
    flex: none;
    min-height: 2.75rem;
    padding: 0 var(--space-4);
    border: 0;
    background: transparent;
    color: var(--tabs-muted, var(--color-ink-600));
    font: inherit;
    font-weight: 600;
    white-space: nowrap;
    cursor: pointer;
  }
}
.tabs > .tab:hover,
.tabs.-hover > .tab:not([aria-selected='true']) {
  color: var(--tabs-ink, var(--color-ink));
}
.tabs > .tab:focus-visible,
.tabs.-focus > .tab[aria-selected='true'] {
  outline: 2px solid var(--focus-ring);
  outline-offset: -2px;
}
.tabs {
  &.-on-dark > .tab:focus-visible,
  &.-on-dark.-focus > .tab[aria-selected='true'] {
    outline-color: var(--color-inverse-ink);
  }
  &.-underline {
    gap: var(--space-2);
    border-bottom: 1px solid var(--tabs-line, var(--color-line));
  }
  &.-underline > .tab {
    padding: 0 var(--space-2);
    border-bottom: 2px solid transparent;
  }
  &.-underline > .tab[aria-selected='true'] {
    border-bottom-color: var(--tabs-ink, var(--color-ink));
    color: var(--tabs-ink, var(--color-ink));
  }
  &.-pill {
    gap: var(--space-1);
    padding: var(--space-1);
    border-radius: var(--radius-pill);
    background: var(--tabs-track, var(--color-accent-soft));
    width: fit-content;
  }
  &.-pill > .tab {
    border-radius: var(--radius-pill);
  }
  &.-pill > .tab[aria-selected='true'] {
    background: var(--tabs-on-bg, var(--color-brand));
    color: var(--tabs-on-ink, var(--color-brand-contrast));
  }
  &.-small > .tab {
    min-height: 2.1rem;
    font-size: var(--text-sm);
  }
}
</style>
