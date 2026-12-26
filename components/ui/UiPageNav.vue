<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';

// The sections of a long page on one line that stays in reach; the one being read is marked. Without `items` it finds
// them itself: every section with an id inside `within`, named by data-nav or by its heading. Pass `items` to have the
// line in the server's HTML. Under a fixed header set --page-nav-top to the header's height.
type Item = { id: string; label: string };
const props = withDefaults(
  defineProps<{ items?: Item[]; within?: string; label?: string; topLabel?: string }>(),
  { items: undefined, within: 'main', label: 'On this page', topLabel: 'Back to top' },
);
const root = ref<HTMLElement | null>(null);
const row = ref<HTMLElement | null>(null);
const foundItems = shallowRef<Item[]>([]);
const list = computed(() => props.items ?? foundItems.value);
const reading = ref('');
let frame = 0;
let observer: ResizeObserver | undefined;
let before = '';

const find = () => {
  if (props.items) return;
  const sections = document.querySelectorAll<HTMLElement>(`${props.within} section[id]`);
  const next = [...sections].flatMap((el) => {
    if (!el.getClientRects().length || el.parentElement?.closest('section[id]')) return [];
    const named = document.getElementById(el.getAttribute('aria-labelledby') ?? '');
    const heading = named ?? el.querySelector('h2, h3');
    const label = el.dataset.nav ?? heading?.textContent?.trim();
    return label ? [{ id: el.id, label }] : [];
  });
  if (JSON.stringify(next) !== JSON.stringify(foundItems.value)) foundItems.value = next;
};
// The last section whose start has passed the upper third of the window; at the end of the page, the last one
const read = () => {
  const page = document.documentElement;
  const ends = scrollY > 0 && scrollY + innerHeight >= page.scrollHeight - 2;
  const passed = list.value.filter(({ id }) => {
    const top = document.getElementById(id)?.getBoundingClientRect().top;
    return top !== undefined && (ends ? top < innerHeight : top <= innerHeight / 3);
  });
  reading.value = passed.at(-1)?.id ?? '';
};
const onScroll = () => {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(read);
};
// A section opened from the line starts below it, not under it
const reserve = () => {
  const el = root.value;
  if (!el) return;
  const css = getComputedStyle(el);
  if (css.position !== 'sticky') return;
  const top = parseFloat(css.top) || 0;
  document.documentElement.style.scrollPaddingTop = `${Math.ceil(top + el.offsetHeight)}px`;
};
// Only the line moves: scrollIntoView would move the page too
watch(
  reading,
  (id) => {
    const line = row.value;
    const link = line?.querySelector<HTMLElement>(`[href="#${CSS.escape(id)}"]`);
    if (!line || !link) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const left = link.getBoundingClientRect().left - line.getBoundingClientRect().left;
    line.scrollTo({ left: line.scrollLeft + left - 32, behavior: calm ? 'instant' : 'smooth' });
  },
  { flush: 'post' },
);
const toTop = () => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' });
};
const refresh = () => {
  find();
  onScroll();
  reserve();
};
watch(list, onScroll, { flush: 'post' });
watch(root, reserve, { flush: 'post' });
onMounted(() => {
  before = document.documentElement.style.scrollPaddingTop;
  refresh();
  // another page, a tab or an accordion changes the height of the content and maybe its sections
  observer = new ResizeObserver(refresh);
  const content = document.querySelector(props.within);
  if (content) observer.observe(content);
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', refresh);
});
onBeforeUnmount(() => {
  cancelAnimationFrame(frame);
  observer?.disconnect();
  removeEventListener('scroll', onScroll);
  removeEventListener('resize', refresh);
  document.documentElement.style.scrollPaddingTop = before;
});
</script>

<template>
  <nav v-if="list.length > 1" ref="root" class="page-nav" :aria-label="label">
    <ul ref="row" class="row">
      <li v-for="x in list" :key="x.id">
        <a
          class="link"
          :href="`#${x.id}`"
          :aria-current="reading === x.id ? 'location' : undefined"
        >
          {{ x.label }}
        </a>
      </li>
    </ul>
    <a
      class="link -top"
      href="#top"
      :aria-label="topLabel"
      :title="topLabel"
      @click.prevent="toTop"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M12 19V5M6 11l6-6 6 6" />
      </svg>
    </a>
  </nav>
</template>

<style scoped>
.page-nav {
  position: sticky;
  z-index: var(--page-nav-z, 10);
  top: var(--page-nav-top, 0px);
  display: flex;
  align-items: center;
  gap: var(--space-2);
  min-width: 0;
  border-block-end: 1px solid var(--color-line);
  background: var(--color-paper);
  & > .row {
    display: flex;
    flex: 1;
    gap: var(--space-1);
    min-width: 0;
    margin: 0;
    padding: 0;
    overflow-x: auto;
    list-style: none;
    scrollbar-width: none;
  }
  & > .row::-webkit-scrollbar {
    display: none;
  }
  & > .row > li {
    flex: none;
    margin: 0;
  }
  & .link {
    display: grid;
    align-items: center;
    min-height: var(--control-height);
    padding-inline: var(--space-3);
    color: var(--color-ink-600);
    font-size: var(--text-sm);
    text-decoration: none;
    white-space: nowrap;
  }
  & .link:hover {
    color: var(--color-ink);
  }
  & .link[aria-current] {
    color: var(--color-ink);
    font-weight: 600;
    box-shadow: inset 0 -2px 0 var(--color-brand);
  }
  & .link:focus-visible {
    outline: 2px solid var(--focus-ring);
    outline-offset: -2px;
  }
  & > .link.-top {
    flex: none;
    width: var(--control-height);
    padding: 0;
    place-items: center;
  }
  & > .link.-top > svg {
    width: 1.2rem;
    height: 1.2rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
  }
  @media print {
    display: none;
  }
}
</style>
