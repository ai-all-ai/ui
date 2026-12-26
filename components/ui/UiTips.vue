<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, useId } from 'vue';

// Tips beside what is pointed at or reached with Tab. One for the whole site, in app.vue; the elements need no component:
// - a button or link without words shows its `aria-label`, so a new icon button needs nothing;
// - `data-tip="…"` on any button or link shows that text, and screen readers read it as its description.
// A finger opens only `data-tip`, by a tap: a tap on an icon button does its work at once. Escape, a press elsewhere or
// leaving closes the tip. `title` keeps the browser's own tip; `data-no-tip`, also around several, turns tips off.
const id = useId();
const tip = ref<HTMLElement | null>(null);
const text = ref('');
const describes = ref(false);
const place = ref({ left: 0, top: 0 });
let owner: HTMLElement | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let pointer = '';

const describe = (element: HTMLElement, on: boolean) => {
  const ids = (element.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
  const others = ids.filter((x) => x !== id);
  const next = on ? [...others, id] : others;
  if (next.length) element.setAttribute('aria-describedby', next.join(' '));
  else element.removeAttribute('aria-describedby');
};
const hide = () => {
  clearTimeout(timer);
  if (!owner) return;
  if (describes.value) describe(owner, false);
  owner = null;
  text.value = '';
  tip.value?.hidePopover();
};
const settle = () => {
  if (!owner || !tip.value) return;
  const box = owner.getBoundingClientRect();
  if (!owner.isConnected || !box.width || box.bottom < 0 || box.top > innerHeight) return hide();
  const { offsetWidth: width, offsetHeight: height } = tip.value;
  const above = box.top - height - 8;
  place.value = {
    left: Math.max(8, Math.min(box.left + (box.width - width) / 2, innerWidth - width - 8)),
    top: above < 8 ? box.bottom + 8 : above,
  };
};
const show = async (element: HTMLElement) => {
  if (owner === element) return;
  hide();
  const own = element.dataset.tip;
  const words = own || element.getAttribute('aria-label');
  if (!words || !element.isConnected || !tip.value?.showPopover) return;
  owner = element;
  text.value = words;
  describes.value = Boolean(own);
  if (own) describe(element, true);
  tip.value.showPopover();
  await nextTick();
  settle();
};
const target = (event: Event) => {
  const element = (event.target as Element | null)?.closest?.<HTMLElement>(
    '[data-tip], :is(a, button, summary, [role="button"])[aria-label]',
  );
  if (!element || element.title || element.closest('[data-no-tip]')) return null;
  return element.dataset.tip || !element.innerText.trim() ? element : null;
};
const over = (event: PointerEvent) => {
  if (event.pointerType === 'touch') return;
  clearTimeout(timer);
  if (tip.value?.contains(event.target as Node)) return; // the tip itself can be pointed at
  // where the pointer itself is a label (UiCursor), a tip would be the second one; focus still opens it
  const labelled = (event.target as Element).closest?.('[data-cursor], [data-cursor-image]');
  const element = labelled ? null : target(event);
  if (element && element === owner) return;
  if (element) timer = setTimeout(() => void show(element), owner ? 0 : 300);
  else if (owner) timer = setTimeout(hide, 150);
};
const leave = () => {
  clearTimeout(timer);
  if (owner) timer = setTimeout(hide, 150);
};
const focus = (event: FocusEvent) => {
  const element = target(event);
  if (element?.matches(':focus-visible')) void show(element);
};
const press = (event: PointerEvent) => {
  pointer = event.pointerType;
  if (!tip.value?.contains(event.target as Node)) hide();
};
const tap = (event: MouseEvent) => {
  const element = pointer === 'touch' ? target(event) : null;
  if (element?.dataset.tip) void show(element);
};
const key = (event: KeyboardEvent) => {
  if (event.key === 'Escape') hide();
};
onMounted(() => {
  document.addEventListener('pointerover', over);
  document.documentElement.addEventListener('pointerleave', leave);
  document.addEventListener('focusin', focus);
  document.addEventListener('focusout', hide);
  document.addEventListener('pointerdown', press);
  document.addEventListener('click', tap);
  document.addEventListener('keydown', key);
  document.addEventListener('scroll', settle, { capture: true, passive: true });
  addEventListener('resize', settle);
});
onBeforeUnmount(() => {
  hide();
  document.removeEventListener('pointerover', over);
  document.documentElement.removeEventListener('pointerleave', leave);
  document.removeEventListener('focusin', focus);
  document.removeEventListener('focusout', hide);
  document.removeEventListener('pointerdown', press);
  document.removeEventListener('click', tap);
  document.removeEventListener('keydown', key);
  document.removeEventListener('scroll', settle, { capture: true });
  removeEventListener('resize', settle);
});
</script>

<template>
  <!-- the name of a button is read by itself, so then the tip is for the eyes only -->
  <div
    :id="id"
    ref="tip"
    class="tip"
    role="tooltip"
    popover="manual"
    :aria-hidden="describes ? undefined : 'true'"
    :style="{ left: `${place.left}px`, top: `${place.top}px` }"
  >
    {{ text }}
  </div>
</template>

<style scoped>
.tip {
  position: fixed;
  inset: auto;
  width: max-content;
  max-width: min(20rem, calc(100vw - 1rem));
  margin: 0;
  padding: var(--space-1) var(--space-2);
  border: 0;
  border-radius: var(--radius-sm);
  background: var(--tip-background, var(--color-inverse));
  color: var(--tip-color, var(--color-inverse-ink));
  font-size: var(--text-sm);
  font-weight: 600;
  line-height: 1.4;
  overflow-wrap: anywhere;
}
</style>
