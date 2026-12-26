import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { Ref } from 'vue';

export interface TurnsOptions {
  /** Seconds one slide stays. Default 5. */
  seconds?: number;
  /** Turn by a sideways swipe. Default true; switch it off when the slider scrolls by itself. */
  swipe?: boolean;
}

const SWIPE = 48; // px

/**
 * Turns slides by itself: `now` goes round `count()`, one step in `seconds`. It waits while the pointer or the focus is
 * inside `host` and while the browser tab is hidden, stops for good when a person picks a slide, and does not start for
 * those who asked for less motion. Whoever uses it shows a pause button: `<UiSliderNav v-model:playing="playing">`.
 */
export function useTurns(
  now: Ref<number>,
  count: () => number,
  host: Readonly<Ref<HTMLElement | null | undefined>>,
  { seconds = 5, swipe = true }: TurnsOptions = {},
) {
  const playing = ref(false);
  let hovered = false;
  let focused = false;
  let expected: number | undefined; // the slide the clock asked for; any other change of `now` comes from a person
  let start: { x: number; y: number } | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let motion: MediaQueryList | undefined;
  let release: (() => void) | undefined;

  const turn = (step: number, byClock = false) => {
    const total = count();
    if (total < 2) return;
    const next = (now.value + step + total) % total;
    if (byClock) expected = next;
    now.value = next;
  };
  // every slide gets its full time: the clock starts again after a wait
  const plan = () => {
    clearTimeout(timer);
    if (!playing.value || hovered || focused || document.hidden) return;
    timer = setTimeout(() => {
      turn(1, true);
      plan();
    }, seconds * 1000);
  };
  const calm = () => {
    if (motion?.matches) playing.value = false;
  };

  watch(
    now,
    (slide) => {
      if (slide !== expected) playing.value = false;
      expected = undefined;
    },
    { flush: 'sync' },
  );
  watch(
    playing,
    (on) => {
      // Play pressed by a person: the pointer and the focus are still on the button and must not hold the show back
      if (on) hovered = focused = false;
      plan();
    },
    { flush: 'sync' },
  );

  const listen = (el: HTMLElement) => {
    const stop = new AbortController();
    const on = <K extends keyof HTMLElementEventMap>(
      name: K,
      act: (event: HTMLElementEventMap[K]) => void,
    ) => el.addEventListener(name, act, { signal: stop.signal, passive: true });
    on('pointerenter', (event) => {
      if (event.pointerType !== 'mouse') return;
      hovered = true;
      plan();
    });
    on('pointerleave', () => {
      hovered = false;
      plan();
    });
    on('focusin', () => {
      focused = true;
      plan();
    });
    on('focusout', (event) => {
      if (el.contains(event.relatedTarget as Node | null)) return;
      focused = false;
      plan();
    });
    if (swipe) {
      on('touchstart', (event) => {
        const touch = event.touches.length === 1 ? event.touches[0] : undefined;
        start = touch && { x: touch.clientX, y: touch.clientY };
      });
      on('touchend', (event) => {
        const touch = event.changedTouches[0];
        if (!start || !touch) return;
        const x = touch.clientX - start.x;
        const y = touch.clientY - start.y;
        start = undefined;
        if (Math.abs(x) > SWIPE && Math.abs(x) > 2 * Math.abs(y)) turn(x < 0 ? 1 : -1);
      });
    }
    return () => stop.abort();
  };

  onMounted(() => {
    motion = matchMedia('(prefers-reduced-motion: reduce)');
    motion.addEventListener('change', calm);
    document.addEventListener('visibilitychange', plan);
    watch(
      host,
      (el) => {
        release?.();
        hovered = focused = false;
        release = el ? listen(el) : undefined;
      },
      { immediate: true, flush: 'post' },
    );
    playing.value = !motion.matches;
  });
  onBeforeUnmount(() => {
    clearTimeout(timer);
    release?.();
    motion?.removeEventListener('change', calm);
    document.removeEventListener('visibilitychange', plan);
  });

  return { playing };
}
