<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';

// Modal: native <dialog>, so focus stays inside, Escape and a click on the backdrop close it, and the page
// behind is dimmed and blurred (--backdrop-blur) and does not scroll.
// Types: size small (confirm), md (default), wide (forms), read (long text); placement center (default), side (a
// panel from the right: filters, cart) or bottom (a sheet on phones); `image` puts a photo across the top.
// Eyebrow, title, lead, body (default slot) and foot (slot, for the actions).
const props = withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    closeLabel?: string;
    lead?: string;
    eyebrow?: string;
    size?: 'small' | 'md' | 'wide' | 'read';
    placement?: 'center' | 'side' | 'bottom';
    image?: string;
  }>(),
  {
    closeLabel: 'Close',
    lead: undefined,
    eyebrow: undefined,
    size: 'md',
    placement: 'center',
    image: undefined,
  },
);
const emit = defineEmits<{ close: [] }>();
const dialog = ref<HTMLDialogElement | null>(null);
const titleId = useId();
let scrollLock = '';

const sync = () => {
  const el = dialog.value;
  if (!el) return;
  if (props.open && !el.open) {
    scrollLock = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    el.showModal();
  } else if (!props.open && el.open) el.close();
};
const onClose = () => {
  if (!dialog.value) return; // already unmounted
  document.documentElement.style.overflow = scrollLock;
  emit('close');
};
watch(() => props.open, sync, { flush: 'post' });
onMounted(sync);
onBeforeUnmount(() => {
  if (!dialog.value?.open) return;
  document.documentElement.style.overflow = scrollLock;
  dialog.value.close(); // removed while open (v-if): the browser returns focus to the opener
});
</script>

<template>
  <dialog
    ref="dialog"
    class="modal"
    :class="[size === 'md' ? '' : `-${size}`, placement === 'center' ? '' : `-${placement}`]"
    :aria-labelledby="titleId"
    @close="onClose"
    @click.self="emit('close')"
  >
    <div class="card">
      <button type="button" class="close" :aria-label="closeLabel" @click="emit('close')">
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
      <img v-if="image" class="cover" :src="image" alt="" />
      <header class="head">
        <p v-if="eyebrow" class="eyebrow">{{ eyebrow }}</p>
        <h2 :id="titleId" class="title">{{ title }}</h2>
        <p v-if="lead" class="lead">{{ lead }}</p>
      </header>
      <div class="body"><slot /></div>
      <footer v-if="$slots.foot" class="foot"><slot name="foot" /></footer>
    </div>
  </dialog>
</template>

<style scoped>
.modal {
  width: min(32rem, calc(100vw - 2rem));
  max-height: calc(100dvh - 2rem);
  padding: 0;
  border: 0;
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  color: var(--color-ink);
  box-shadow: var(--shadow-modal);
  &[open] {
    animation: modal-in 180ms ease-out;
  }
  &::backdrop {
    background: var(--color-dim);
    -webkit-backdrop-filter: blur(var(--backdrop-blur));
    backdrop-filter: blur(var(--backdrop-blur));
  }
  &.-small {
    width: min(24rem, calc(100vw - 2rem));
  }
  &.-wide {
    width: min(48rem, calc(100vw - 2rem));
  }
  &.-read {
    width: min(40rem, calc(100vw - 2rem));
  }
  &.-side {
    inset: 0 0 0 auto;
    width: min(26rem, 100vw);
    height: 100dvh;
    max-height: none;
    margin: 0;
    border-radius: var(--radius-lg) 0 0 var(--radius-lg);
  }
  &.-side[open] {
    animation-name: modal-side;
  }
  &.-bottom {
    inset: auto 0 0;
    width: min(40rem, 100vw);
    max-height: 85dvh;
    margin: 0 auto;
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  }
  &.-bottom[open] {
    animation-name: modal-bottom;
  }
  & > .card {
    position: relative;
    display: grid;
    gap: var(--space-4);
    padding: var(--space-8) var(--space-6) var(--space-6);
  }
  &.-small > .card {
    gap: var(--space-3);
    padding: var(--space-6);
    text-align: center;
  }
  &.-bottom > .card::before {
    content: '';
    justify-self: center;
    width: 2.5rem;
    height: 0.25rem;
    margin-top: calc(var(--space-4) * -1);
    border-radius: var(--radius-pill);
    background: var(--color-line-strong);
  }
  & > .card > .cover {
    display: block;
    width: calc(100% + var(--space-6) * 2);
    max-width: none;
    height: 11rem;
    margin: calc(var(--space-8) * -1) calc(var(--space-6) * -1) 0;
    object-fit: cover;
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  }
  & > .card > .close {
    position: absolute;
    top: var(--space-3);
    right: var(--space-3);
    z-index: 1;
    display: grid;
    width: 2.25rem;
    height: 2.25rem;
    place-items: center;
    padding: 0;
    border: 0;
    border-radius: var(--radius-pill);
    background: var(--color-glass);
    color: var(--color-ink-600);
    cursor: pointer;
  }
  & > .card > .close:hover {
    background: var(--color-accent-soft);
    color: var(--color-ink);
  }
  & > .card > .close > svg {
    width: 1.1rem;
    height: 1.1rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
  }
  & > .card > .head {
    display: grid;
    gap: var(--space-2);
    padding-right: var(--space-8);
  }
  &.-small > .card > .head {
    padding-right: 0;
  }
  & > .card > .head > .eyebrow {
    margin: 0;
    color: var(--color-ink-500);
    font-size: var(--text-xs);
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  & > .card > .head > .title {
    margin: 0;
    font-size: var(--text-2xl);
  }
  & > .card > .head > .lead {
    margin: 0;
    color: var(--color-ink-600);
  }
  &.-read > .card > .body {
    line-height: 1.7;
  }
  & > .card > .foot {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--space-2);
  }
  &.-small > .card > .foot {
    justify-content: center;
  }
}
@keyframes modal-in {
  from {
    opacity: 0;
    transform: translateY(0.5rem) scale(0.98);
  }
}
@keyframes modal-side {
  from {
    transform: translateX(100%);
  }
}
@keyframes modal-bottom {
  from {
    transform: translateY(100%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .modal[open] {
    animation: none;
  }
}
</style>
