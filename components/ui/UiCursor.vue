<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue';

// The pointer becomes a label over what carries `data-cursor`: "Buy", "Enlarge". One for the whole site, in app.vue.
// `data-cursor-image` puts a picture there instead; the slot takes any look of the site. Put it on a link or a button: a
// press goes to that element, the label only follows. It is for a mouse alone: a finger, a keyboard and a screen reader
// use the link as it is, so the link needs words of its own. A button inside, such as "Save", keeps the usual pointer.
const label = ref<HTMLElement | null>(null);
const host = shallowRef<HTMLElement | null>(null);
const text = ref('');
const image = ref('');
let at = { x: 0, y: 0 };

const move = () => {
  if (label.value) label.value.style.translate = `calc(${at.x}px - 50%) calc(${at.y}px - 50%)`;
};
const hide = () => {
  if (!host.value) return;
  host.value.removeAttribute('data-cursor-on');
  host.value = null;
  label.value?.hidePopover();
};
const show = async (element: HTMLElement) => {
  if (host.value === element || !label.value?.showPopover) return;
  hide();
  text.value = element.dataset.cursor ?? '';
  image.value = element.dataset.cursorImage ?? '';
  if (!text.value && !image.value) return;
  host.value = element;
  await nextTick();
  if (host.value !== element) return;
  move();
  label.value?.showPopover();
  element.setAttribute('data-cursor-on', '');
};
const over = (event: PointerEvent) => {
  at = { x: event.clientX, y: event.clientY };
  if (event.pointerType !== 'mouse') return hide();
  const target = event.target as Element | null;
  const element = target?.closest?.<HTMLElement>('[data-cursor], [data-cursor-image]');
  const inner = target?.closest?.('a, button, input, select, textarea, summary, label');
  const own = inner && element !== inner && element?.contains(inner);
  if (!element || own || element.matches(':disabled, [aria-disabled="true"]')) hide();
  else void show(element);
};
const track = (event: PointerEvent) => {
  at = { x: event.clientX, y: event.clientY };
  if (!host.value) return;
  if (host.value.isConnected) move();
  else hide();
};
onMounted(() => {
  document.addEventListener('pointerover', over);
  document.addEventListener('pointermove', track, { passive: true });
  document.documentElement.addEventListener('pointerleave', hide);
  addEventListener('blur', hide);
});
onBeforeUnmount(() => {
  hide();
  document.removeEventListener('pointerover', over);
  document.removeEventListener('pointermove', track);
  document.documentElement.removeEventListener('pointerleave', hide);
  removeEventListener('blur', hide);
});
</script>

<template>
  <div ref="label" class="cursor" popover="manual" aria-hidden="true">
    <slot :text="text" :image="image">
      <img v-if="image" class="picture" :src="image" alt="" />
      <span v-else class="text">{{ text }}</span>
    </slot>
  </div>
</template>

<!-- the arrow goes only while the label is there: without JavaScript the pointer is as usual -->
<style>
[data-cursor-on],
[data-cursor-on] * {
  cursor: none;
}
</style>

<style scoped>
.cursor {
  position: fixed;
  inset: 0 auto auto 0;
  width: max-content;
  height: auto;
  margin: 0;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  overflow: visible;
  pointer-events: none;
  &:popover-open > * {
    animation: cursor-in 160ms ease-out;
  }
  & > .text {
    display: grid;
    min-width: var(--cursor-size, 6rem);
    min-height: var(--cursor-size, 6rem);
    max-width: 12rem;
    padding: var(--space-3);
    place-items: center;
    border-radius: var(--cursor-radius, var(--radius-pill));
    background: var(--cursor-background, var(--color-brand));
    color: var(--cursor-color, var(--color-brand-contrast));
    font-weight: 600;
    line-height: 1.2;
    text-align: center;
  }
  & > .picture {
    display: block;
    width: var(--cursor-size, 6rem);
    height: auto;
  }
}
@keyframes cursor-in {
  from {
    opacity: 0;
    scale: 0.6;
  }
}
@media (prefers-reduced-motion: reduce) {
  .cursor:popover-open > * {
    animation: none;
  }
}
</style>
