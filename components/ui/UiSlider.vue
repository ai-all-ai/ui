<script setup lang="ts" generic="T">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import UiSliderNav from './UiSliderNav.vue';
import { useTurns } from '@ai.all/ui/turns';

// A strip of slides: swipe, wheel, keys or the buttons below. Where not all slides fit, the next one shows at the edge.
// `perView` slides stand side by side when there is room for `minWidth` each; the strip follows its own width, not the
// window's. `seconds` makes it turn by itself, with a pause button and the rules of useTurns.
const props = withDefaults(
  defineProps<{
    items: readonly T[];
    label: string;
    perView?: number;
    minWidth?: string;
    seconds?: number;
    dots?: boolean;
    arrows?: boolean;
    onDark?: boolean;
    prevLabel?: string;
    nextLabel?: string;
    goToLabel?: string;
    pauseLabel?: string;
    playLabel?: string;
  }>(),
  {
    perView: 3,
    minWidth: '16rem',
    seconds: undefined,
    dots: true,
    arrows: true,
    onDark: false,
    prevLabel: undefined,
    nextLabel: undefined,
    goToLabel: undefined,
    pauseLabel: undefined,
    playLabel: undefined,
  },
);
const now = defineModel<number>({ default: 0 });
const host = ref<HTMLElement | null>(null);
const track = ref<HTMLElement | null>(null);
// Where the strip can stop; before it is measured, as many as there are when `perView` slides fit
const stops = ref<number[]>([]);
const count = computed(
  () => stops.value.length || Math.max(1, props.items.length - props.perView + 1),
);
const turns = props.seconds
  ? useTurns(now, () => count.value, host, { seconds: props.seconds, swipe: false })
  : undefined;
const playing = computed({
  get: () => (count.value > 1 ? turns?.playing.value : undefined),
  set: (on) => {
    if (turns) turns.playing.value = Boolean(on);
  },
});

let target: number | undefined; // the position the buttons or the clock asked for, until the strip is there
let width = 0; // of the strip when it was measured
let settle: ReturnType<typeof setTimeout> | undefined;
let observer: ResizeObserver | undefined;

const measure = () => {
  const el = track.value;
  if (!el) return;
  width = el.clientWidth;
  const end = el.scrollWidth - el.clientWidth;
  const left = el.getBoundingClientRect().left - el.scrollLeft;
  const starts = [...el.querySelectorAll('.slide')].map((slide) =>
    Math.min(end, Math.round(slide.getBoundingClientRect().left - left)),
  );
  stops.value = end > 1 ? starts.filter((x, i) => !i || x - starts[i - 1]! > 1) : [0];
  if (now.value >= stops.value.length) now.value = stops.value.length - 1;
};
const nearest = (position: number) =>
  stops.value.reduce(
    (best, stop, i) =>
      Math.abs(stop - position) < Math.abs(stops.value[best]! - position) ? i : best,
    0,
  );
const show = (index: number, smooth = true) => {
  const el = track.value;
  const stop = stops.value[index];
  if (!el || stop === undefined || Math.abs(el.scrollLeft - stop) < 2) return;
  target = stop;
  const calm = !smooth || matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollTo({ left: stop, behavior: calm ? 'instant' : 'smooth' });
};
const onScroll = () => {
  if (track.value?.clientWidth !== width) return; // the strip is being resized: the observer measures it
  clearTimeout(settle);
  settle = setTimeout(() => (target = undefined), 150);
  if (target === undefined && track.value) now.value = nearest(track.value.scrollLeft);
};
// a hand on the strip takes over from a movement that is still going
const grab = () => {
  target = undefined;
};
watch(now, (index) => {
  if (track.value && nearest(track.value.scrollLeft) !== index) show(index);
});
watch(() => [props.items.length, props.perView, props.minWidth], measure, { flush: 'post' });
onMounted(() => {
  measure();
  if (now.value) show(now.value, false);
  observer = new ResizeObserver(() => {
    measure();
    show(now.value, false);
  });
  if (track.value) observer.observe(track.value);
});
onBeforeUnmount(() => {
  clearTimeout(settle);
  observer?.disconnect();
});
</script>

<template>
  <section
    ref="host"
    class="slider"
    :class="{ '-single': perView === 1 }"
    :style="{ '--slides': perView, '--slide-min': minWidth }"
    :aria-label="label"
  >
    <div
      ref="track"
      class="track"
      role="group"
      :aria-label="label"
      tabindex="0"
      @scroll.passive="onScroll"
      @pointerdown.passive="grab"
      @wheel.passive="grab"
    >
      <ul class="slides">
        <li v-for="(item, index) in items" :key="index" class="slide">
          <slot :item="item" :index="index" />
        </li>
      </ul>
    </div>
    <div v-if="count > 1 || $slots.action" class="bar">
      <UiSliderNav
        v-if="count > 1"
        v-model="now"
        v-model:playing="playing"
        :count="count"
        :loop="Boolean(seconds)"
        :dots="dots"
        :arrows="arrows"
        :on-dark="onDark"
        :prev-label="prevLabel"
        :next-label="nextLabel"
        :go-to-label="goToLabel"
        :pause-label="pauseLabel"
        :play-label="playLabel"
      />
      <div v-if="$slots.action" class="action"><slot name="action" /></div>
    </div>
  </section>
</template>

<style scoped>
.slider {
  --slide-gap: var(--grid-gutter);
  min-width: 0;
  & > .track {
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
  }
  & > .track::-webkit-scrollbar {
    display: none;
  }
  & > .track:focus-visible {
    outline: 2px solid var(--focus-ring);
    outline-offset: 2px;
  }
  & > .track > .slides {
    display: flex;
    gap: var(--slide-gap);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  /* an equal share of the row, not under the minimum; never the whole row, so the next slide is seen */
  & > .track > .slides > .slide {
    flex: 0 0
      min(
        var(--slide-most, 86%),
        max(var(--slide-min), (100% - (var(--slides) - 1) * var(--slide-gap)) / var(--slides))
      );
    min-width: 0;
    margin: 0;
    scroll-snap-align: start;
  }
  &.-single {
    --slide-most: 100%;
  }
  & > .bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3) var(--space-4);
    margin-top: var(--space-4);
  }
  & > .bar > .action {
    margin-inline-start: auto;
  }
}
</style>
