<script setup lang="ts">
// Edge mark: the sign of a chosen block. It lies on the block's top border, half outside, so it takes no room from the
// text. For options, price plans, payment methods and tabs. The block needs position: relative and must not clip.
// The mark is only a picture: the choice itself is told by the control (checked, aria-selected, aria-pressed), or by
// `label` where there is no control. The slot replaces the check with a short word or an icon.
withDefaults(defineProps<{ position?: 'start' | 'center' | 'end'; label?: string }>(), {
  position: 'end',
  label: undefined,
});
</script>

<template>
  <span
    class="edge-mark"
    :class="position === 'end' ? '' : `-${position}`"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
  >
    <slot>
      <svg class="check" viewBox="0 0 24 24" focusable="false">
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </slot>
  </span>
</template>

<style scoped>
.edge-mark {
  position: absolute;
  inset-block-start: 0;
  inset-inline-end: var(--space-4);
  z-index: 1;
  display: inline-grid;
  min-width: 1.5rem;
  height: 1.5rem;
  place-items: center;
  padding-inline: var(--space-1);
  border-radius: var(--radius-pill);
  background: var(--color-brand);
  color: var(--color-brand-contrast);
  font-size: var(--text-xs);
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  pointer-events: none;
  translate: 0 -50%;
  &.-start {
    inset-inline: var(--space-4) auto;
  }
  &.-center {
    inset-inline: 0;
    width: fit-content;
    margin-inline: auto;
  }
  & > .check {
    width: 1rem;
    height: 1rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.4;
  }
}
</style>
