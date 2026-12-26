<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';

import { useUiDevTools } from '@ai.all/ui/dev-tools';
// Developer tools over the page, for checking layout:
// - layout grid: 12 / 16 / 24 columns inside the page's content container, a dashed line one base step (--grid-edge) outside (Alt+G);
// - baseline rhythm: horizontal lines every --rhythm-step from the top of <main>, scrolling with the page (Alt+R);
// - outlines: a thin outline on every element to see boxes and overflow (Alt+O);
// - viewport size: width × height and the breakpoint in a corner badge (Alt+S);
// - audit: marks in red what a page is missing for accessibility and SEO (no alt, no label, no name, skipped
//   heading level, several h1, short title or description, no canonical, duplicate ids) and lists it (Alt+A).
// Put it once in app.vue or the default layout. State is shared per Vue app, so a settings panel such as the /ui
// Tools tab switches the same tools, and it is kept in localStorage.
// Site setting runtimeConfig.public.uiDevTools (or NUXT_PUBLIC_UI_DEV_TOOLS): 'dev' (default), 'always' or 'off'.
const STEPS = [0, 12, 16, 24];
const { visible, cols, button, rhythm, outlines, size, audit, routePath } = useUiDevTools();
const issues = ref<{ el: Element | null; text: string }[]>([]);
const viewport = ref('');
const KEY = 'ui-dev-tools';

const next = () => {
  cols.value = STEPS[(STEPS.indexOf(cols.value) + 1) % STEPS.length] ?? 0;
};
// The kit breakpoints, the same numbers as the CSS media queries and as tokens/breakpoints.json (test/breakpoints.test.mjs keeps them equal).
const BREAKPOINTS = [480, 768, 1024, 1280, 1440];
const NAMES = ['phone', 'tablet narrow', 'tablet wide', 'laptop', 'desktop', 'wide'];
// The band is read with matchMedia, so the label follows the same queries as the CSS.
const band = () => {
  const i = BREAKPOINTS.findIndex((n) => window.matchMedia(`(max-width: ${n}px)`).matches);
  return NAMES[i === -1 ? NAMES.length - 1 : i];
};
const measureViewport = () => {
  const w = window.innerWidth;
  viewport.value = `${w} × ${window.innerHeight} · ${band()}`;
};
// The grid follows the page's real content container, not a fixed token width. An element with data-dev-grid names it;
// without one it is found: backgrounds and photos may run the full width, the content box they share does not.
type Box = { left: number; width: number };
const box = ref<Box>({ left: 0, width: 0 });
const fallback = ref(false); // no container found: the grid is drawn over <main> and the button says so
const mainOf = () => document.querySelector('main') ?? document.body;
const inner = (el: Element): Box => {
  const r = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  const pl = parseFloat(cs.paddingLeft) || 0;
  const pr = parseFloat(cs.paddingRight) || 0;
  return { left: r.left + pl, width: Math.max(0, r.width - pl - pr) };
};
// max-width: 100% (every photo has it) limits nothing; 73rem or min(100%, 73rem) does.
const limited = (cs: CSSStyleDeclaration) => /\dpx/.test(cs.maxWidth);
// A block fills its parent unless something narrows it: width: min(100% - 4rem, 73rem) leaves no max-width to read.
const narrowed = (el: Element, parent: Element) => {
  const width = el.getBoundingClientRect().width;
  const room = inner(parent).width;
  return width < room - 1 && width > room / 3;
};
// Media fills whatever it is given, and text is often centred with a width of its own: neither is a container.
const CONTENT =
  'img, picture, svg, video, canvas, iframe, object, embed, p, h1, h2, h3, h4, h5, h6, ul, ol, dl, blockquote, figure, table, pre, form, a, button';
const contentBox = (): Box | undefined => {
  const main = mainOf();
  const m = main.getBoundingClientRect();
  const page = document.documentElement.clientWidth;
  // <main> itself is the container
  if (limited(getComputedStyle(main)) && inner(main).width < page - 1) return inner(main);
  type Seen = Map<string, Box & { n: number }>;
  const collect = (parent: Element, byPadding: boolean, seen: Seen = new Map()) => {
    for (const el of parent.children) {
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || el.matches(CONTENT)) continue;
      if (cs.position !== 'fixed' && cs.position !== 'absolute' && cs.display !== 'inline') {
        const b = inner(el);
        const centred = Math.abs(2 * b.left + b.width - 2 * m.left - m.width) <= 2;
        const narrower = b.width > 0 && b.width < page - 1;
        if (centred && narrower && (byPadding || limited(cs) || narrowed(el, parent))) {
          const key = `${Math.round(b.left)}|${Math.round(b.width)}`;
          seen.set(key, { ...b, n: (seen.get(key)?.n ?? 0) + 1 });
          continue; // a centred text inside a container is not another container
        }
      }
      collect(el, byPadding, seen);
    }
    return [...seen.values()].sort((a, b) => b.n - a.n || b.width - a.width)[0];
  };
  const byWidth = collect(main, false);
  const byPadding = collect(main, true);
  // Sections with side padding only: one narrow block with a width of its own must not outvote them.
  return byWidth && byPadding && byPadding.n < 3 * byWidth.n ? byWidth : byPadding;
};
const edge = ref(24); // --grid-edge in px
const measureBox = () => {
  const own = document.querySelector('[data-dev-grid]');
  const found = own ? inner(own) : contentBox();
  box.value = found ?? inner(mainOf());
  fallback.value = !found;
  const e = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--grid-edge'));
  if (Number.isFinite(e)) edge.value = e;
};
// The rhythm lines start at the top of <main> and belong to the page, so they scroll with the text they are checked against.
const rhythmLayer = ref<HTMLElement | null>(null);
const rhythmBox = ref({ top: 0, left: 0, width: 0, height: 0 });
const measureRhythm = () => {
  const layer = rhythmLayer.value;
  if (!layer) return;
  const top = mainOf().getBoundingClientRect().top;
  const bottom = Math.max(
    document.body.getBoundingClientRect().bottom,
    mainOf().getBoundingClientRect().bottom,
  );
  const host = layer.offsetParent;
  const placed = host && getComputedStyle(host).position !== 'static';
  const origin = placed ? host.getBoundingClientRect() : { top: -scrollY, left: -scrollX };
  rhythmBox.value = {
    top: top - origin.top - (placed ? host.clientTop : 0),
    left: -scrollX - origin.left - (placed ? host.clientLeft : 0),
    width: document.documentElement.clientWidth,
    height: Math.max(0, bottom - top),
  };
};
const measure = () => {
  measureViewport();
  if (cols.value) measureBox();
  if (rhythm.value) measureRhythm();
};
// late images, fonts and opened blocks move the content after the first measure
let resized: ResizeObserver | undefined;
let frame = 0;
const measureSoon = () => {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(measure);
};
const onKey = (e: KeyboardEvent) => {
  if (!e.altKey) return;
  const act: Record<string, () => void> = {
    KeyG: next,
    KeyR: () => (rhythm.value = !rhythm.value),
    KeyO: () => (outlines.value = !outlines.value),
    KeyS: () => (size.value = !size.value),
    KeyA: () => (audit.value = !audit.value),
  };
  if (act[e.code]) {
    e.preventDefault();
    act[e.code]!();
  }
};
// shortcut: page-level checks only; a full audit (Lighthouse, ds7 audit) stays in CI.
const runAudit = () => {
  document.querySelectorAll('.dev-issue').forEach((el) => {
    el.classList.remove('dev-issue');
    el.removeAttribute('data-dev-issue');
  });
  if (!audit.value) return (issues.value = []);
  const found: { el: Element | null; text: string }[] = [];
  const flag = (el: Element | null, text: string) => {
    found.push({ el, text });
    if (el) {
      el.classList.add('dev-issue');
      el.setAttribute('data-dev-issue', text);
    }
  };
  const page = document.querySelectorAll('body *:not(.dev-grid, .dev-grid *)');
  const named = (el: Element) =>
    (el.textContent ?? '').trim() ||
    el.getAttribute('aria-label') ||
    el.getAttribute('aria-labelledby') ||
    el.getAttribute('title');
  page.forEach((el) => {
    // Only what is on screen: hidden tabs, closed dialogs and collapsed parts are checked when they show.
    if (!el.getClientRects().length) return;
    const tag = el.tagName;
    if (tag === 'IMG' && !el.hasAttribute('alt')) flag(el, 'Image without alt');
    if (
      tag === 'IMG' &&
      !(el.getAttribute('width') && el.getAttribute('height')) &&
      getComputedStyle(el.parentElement ?? el).aspectRatio === 'auto'
    )
      flag(el, 'Image without width and height (or a ratio box)');
    if (
      (tag === 'BUTTON' || tag === 'A') &&
      !named(el) &&
      !el.querySelector('img[alt]:not([alt=""])')
    )
      flag(el, `${tag === 'A' ? 'Link' : 'Button'} without a name`);
    if (tag === 'A' && !el.getAttribute('href')) flag(el, 'Link without href');
    if (
      ['INPUT', 'SELECT', 'TEXTAREA'].includes(tag) &&
      (el as HTMLInputElement).type !== 'hidden'
    ) {
      const id = el.id;
      const labelled =
        el.closest('label') ||
        (id && document.querySelector(`label[for="${CSS.escape(id)}"]`)) ||
        el.getAttribute('aria-label') ||
        el.getAttribute('aria-labelledby');
      if (!labelled) flag(el, 'Field without a label');
    }
  });
  let last = 0;
  const headings = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].filter(
    (h) => h.getClientRects().length,
  );
  headings.forEach((h) => {
    const level = Number(h.tagName[1]);
    if (last && level > last + 1) flag(h, `Heading skips a level (h${last} → h${level})`);
    last = level;
  });
  const h1 = headings.filter((h) => h.tagName === 'H1').length;
  if (h1 !== 1) flag(null, `Page has ${h1} h1 (needs exactly one)`);
  const ids = new Map<string, number>();
  document.querySelectorAll('[id]').forEach((el) => ids.set(el.id, (ids.get(el.id) ?? 0) + 1));
  ids.forEach(
    (n, id) => n > 1 && flag(document.getElementById(id), `Duplicate id "${id}" (${n}×)`),
  );
  const title = document.title.trim();
  if (title.length < 10 || title.length > 60)
    flag(null, `Title is ${title.length} characters (10–60)`);
  const desc =
    document.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() ?? '';
  if (desc.length < 50 || desc.length > 160)
    flag(null, `Meta description is ${desc.length} characters (50–160)`);
  const robots = document.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '';
  if (!robots.includes('noindex') && !document.querySelector('link[rel="canonical"]'))
    flag(null, 'No canonical link');
  if (!document.documentElement.lang) flag(null, 'No lang on <html>');
  issues.value = found;
};
const goTo = (el: Element | null) => el?.scrollIntoView({ block: 'center' });
watch(audit, () => nextTick(runAudit));
watch([cols, rhythm], () => nextTick(measure));
watch([cols, button, rhythm, outlines, size, audit], () => {
  document.documentElement.classList.toggle('dev-outlines', outlines.value);
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({
        cols: cols.value,
        button: button.value,
        rhythm: rhythm.value,
        outlines: outlines.value,
        size: size.value,
        audit: audit.value,
      }),
    );
  } catch {
    // Private mode: the tools still work, they are just not remembered.
  }
});
onMounted(() => {
  if (!visible) return;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    if (STEPS.includes(saved.cols)) cols.value = saved.cols;
    button.value = saved.button !== false;
    rhythm.value = saved.rhythm === true;
    outlines.value = saved.outlines === true;
    size.value = saved.size === true;
    audit.value = saved.audit === true;
  } catch {
    // Storage blocked or broken: start with everything off.
  }
  measure();
  window.addEventListener('keydown', onKey);
  window.addEventListener('resize', measure);
  resized = new ResizeObserver(measureSoon);
  resized.observe(document.body);
});
onBeforeUnmount(() => {
  resized?.disconnect();
  cancelAnimationFrame(frame);
  window.removeEventListener('keydown', onKey);
  window.removeEventListener('resize', measure);
  document.documentElement.classList.remove('dev-outlines');
  audit.value &&
    document.querySelectorAll('.dev-issue').forEach((el) => el.classList.remove('dev-issue'));
});
// Re-check after page changes (route or tab switches) while the audit is on.
let auditTimer: ReturnType<typeof setTimeout> | undefined;
watch(routePath, () => {
  nextTick(measure);
  clearTimeout(auditTimer);
  if (audit.value) auditTimer = setTimeout(runAudit, 300);
});
onBeforeUnmount(() => clearTimeout(auditTimer));
defineExpose({ runAudit });
</script>

<template>
  <div v-if="visible" class="dev-grid">
    <button
      v-if="button"
      type="button"
      class="btn"
      :aria-pressed="cols > 0"
      :title="
        cols && fallback
          ? 'No content container found: put data-dev-grid on it (Alt+G)'
          : 'Layout grid (Alt+G)'
      "
      @click="next"
    >
      Grid{{ cols ? ` ${cols}${fallback ? ' · no container' : ''}` : '' }}
    </button>
    <div
      v-if="cols"
      class="lines"
      :style="{ '--dev-cols': cols, left: `${box.left}px`, width: `${box.width}px` }"
      aria-hidden="true"
    >
      <i v-for="n in cols" :key="n" />
    </div>
    <div
      v-if="cols"
      class="edge"
      :style="{ left: `${box.left - edge}px`, width: `${box.width + edge * 2}px` }"
      aria-hidden="true"
    />
    <div
      v-if="rhythm"
      ref="rhythmLayer"
      class="rhythm"
      :style="{
        top: `${rhythmBox.top}px`,
        left: `${rhythmBox.left}px`,
        width: `${rhythmBox.width}px`,
        height: `${rhythmBox.height}px`,
      }"
      aria-hidden="true"
    />
    <output v-if="size" class="size">{{ viewport }}</output>
    <aside v-if="audit" class="audit" aria-label="Page audit">
      <p class="audit-head">
        <strong>{{
          issues.length ? `${issues.length} issue${issues.length > 1 ? 's' : ''}` : 'No issues'
        }}</strong>
        <button type="button" class="audit-btn" @click="runAudit">Re-check</button>
      </p>
      <ol v-if="issues.length" class="audit-list">
        <li v-for="(it, i) in issues.slice(0, 40)" :key="i">
          <button type="button" class="audit-item" :disabled="!it.el" @click="goTo(it.el)">
            {{ it.text }}
          </button>
        </li>
      </ol>
    </aside>
  </div>
</template>

<style scoped>
.dev-grid > .btn {
  position: fixed;
  bottom: var(--space-3);
  left: var(--space-3);
  z-index: 1000;
  min-height: 2rem;
  padding: 0 var(--space-3);
  border: 0;
  border-radius: var(--radius-pill);
  background: var(--color-ink-600);
  color: var(--color-brand-contrast);
  font: inherit;
  font-size: var(--text-xs);
  font-weight: 700;
  cursor: pointer;
  &[aria-pressed='true'] {
    background: var(--color-danger);
  }
  &:focus-visible {
    outline: 2px solid var(--focus-ring);
    outline-offset: 2px;
  }
}
.dev-grid > .lines,
.dev-grid > .edge,
.dev-grid > .rhythm {
  position: fixed;
  inset: 0;
  z-index: 999;
  height: 100vh;
  right: auto;
  pointer-events: none;
  opacity: 0.85;
}
.dev-grid > .rhythm {
  position: absolute;
}
.dev-grid > .lines {
  display: grid;
  grid-template-columns: repeat(var(--dev-cols), minmax(0, 1fr));
  gap: var(--grid-gutter);
  & > i {
    border-inline: 1px solid var(--color-danger);
    background: color-mix(in srgb, var(--color-danger) 10%, transparent);
  }
}

.dev-grid > .edge {
  border-inline: 1px dashed var(--color-danger);
}
.dev-grid > .rhythm {
  background: repeating-linear-gradient(
    to bottom,
    transparent 0 calc(var(--rhythm-step) - 1px),
    color-mix(in srgb, var(--color-info) 45%, transparent) calc(var(--rhythm-step) - 1px)
      var(--rhythm-step)
  );
}
.dev-grid > .audit {
  position: fixed;
  right: var(--space-3);
  bottom: calc(var(--space-3) + 2.5rem);
  z-index: 1000;
  width: min(22rem, calc(100vw - 1.5rem));
  max-height: 50vh;
  overflow-y: auto;
  padding: var(--space-3);
  border: 1px solid var(--color-danger);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  box-shadow: var(--shadow-modal);
  font-size: var(--text-xs);
  & > .audit-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 0 0 var(--space-2);
    color: var(--color-danger);
  }
  & > .audit-list {
    margin: 0;
    padding-left: var(--space-4);
  }
  & > .audit-list > li > .audit-item,
  & > .audit-head > .audit-btn {
    padding: 0;
    border: 0;
    background: none;
    color: var(--color-ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  & > .audit-list > li > .audit-item:hover:not(:disabled),
  & > .audit-head > .audit-btn:hover {
    text-decoration: underline;
  }
  & > .audit-list > li > .audit-item:disabled {
    cursor: default;
  }
}
.dev-grid > .size {
  position: fixed;
  right: var(--space-3);
  bottom: var(--space-3);
  z-index: 1000;
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-pill);
  background: var(--color-ink);
  color: var(--color-brand-contrast);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
}
</style>

<style>
/* Audit tool: offenders in red; the message shows on hover (global on purpose, it marks the whole page). */
.dev-issue,
html.dev-outlines .dev-issue {
  outline: 2px solid var(--color-danger);
  outline-offset: 2px;
}
/* Outlines tool: every element gets a thin outline (global on purpose, it has to reach the whole page). */
.dev-outlines *:not(.dev-grid, .dev-grid *) {
  outline: 1px solid color-mix(in srgb, var(--color-info) 40%, transparent);
  outline-offset: -1px;
}
</style>
