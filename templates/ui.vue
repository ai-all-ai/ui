<!-- /ui brandbook: foundations, base HTML elements with their tags, every component with its ID, and a copyable catalog. -->
<script setup lang="ts">
import './kit-header.css';
import baseTheme from '../tokens/theme-base.css?raw';
import {
  computed,
  defineAsyncComponent,
  defineComponent,
  h,
  nextTick,
  onBeforeUnmount,
  onErrorCaptured,
  onMounted,
  reactive,
  ref,
  shallowReactive,
  watch,
} from 'vue';
import type { Component, Ref } from 'vue';
import { useHead, useNuxtApp, useRoute, useRouter, useRuntimeConfig } from '#imports';
import { useUiDevTools } from '@ai.all/ui/dev-tools';
import { flag } from '@ai.all/ui/flags';
import { searchEntries } from '@ai.all/ui/search';
import UiAccordion from '../components/ui/UiAccordion.vue';
import UiAlert from '../components/ui/UiAlert.vue';
import UiBreadcrumb from '../components/ui/UiBreadcrumb.vue';
import UiButton from '../components/ui/UiButton.vue';
import UiCardGrid from '../components/ui/UiCardGrid.vue';
import UiCheckbox from '../components/ui/UiCheckbox.vue';
import UiChips from '../components/ui/UiChips.vue';
import UiConsent from '../components/ui/UiConsent.vue';
import UiCopyButton from '../components/ui/UiCopyButton.vue';
import UiCounter from '../components/ui/UiCounter.vue';
import UiCursor from '../components/ui/UiCursor.vue';
import UiEdgeMark from '../components/ui/UiEdgeMark.vue';
import UiField from '../components/ui/UiField.vue';
import UiIcon from '../components/ui/UiIcon.vue';
import UiImg from '../components/ui/UiImg.vue';
import UiLangPicker from '../components/ui/UiLangPicker.vue';
import UiLightbox from '../components/ui/UiLightbox.vue';
import UiMedia from '../components/ui/UiMedia.vue';
import UiModal from '../components/ui/UiModal.vue';
import UiPageNav from '../components/ui/UiPageNav.vue';
import UiPriceBox from '../components/ui/UiPriceBox.vue';
import UiSearch from '../components/ui/UiSearch.vue';
import UiSelect from '../components/ui/UiSelect.vue';
import UiSlider from '../components/ui/UiSlider.vue';
import UiSliderNav from '../components/ui/UiSliderNav.vue';
import UiSpecs from '../components/ui/UiSpecs.vue';
import UiStepper from '../components/ui/UiStepper.vue';
import UiSwitch from '../components/ui/UiSwitch.vue';
import UiTabs from '../components/ui/UiTabs.vue';
import UiTag from '../components/ui/UiTag.vue';
import UiTimeline from '../components/ui/UiTimeline.vue';
import UiTips from '../components/ui/UiTips.vue';

useHead({
  title: 'Brandbook · /ui',
  meta: [
    { name: 'robots', content: 'noindex, nofollow' },
    {
      name: 'description',
      content:
        'Brandbook of the site: tokens, base HTML elements, every component with its ID, and developer tools.',
    },
  ],
});

// the gallery page exists on the dev server only
const galleryLink = useRuntimeConfig().public.aiallUiGallery === true;

// Tabs: each tab is its own page of the brandbook, kept in the URL (?tab=) so it can be linked and reloaded.
// A section of the site stands in Components; with `tab: true` it is a page of its own beside the package's.
type BrandbookSection = { id: string; name: string; tab?: boolean };
const props = defineProps<{
  sections?: BrandbookSection[];
  themeLabel?: string;
  themeSource?: string;
}>();
const tokenQuery = ref('');
const baseTokenProbe = ref<HTMLElement | null>(null);
const liveBaseTokens = ref<Record<string, string>>({});
const liveTokens = ref<Record<string, string>>({});
function tokenDeclarations(source: string) {
  const declarations = new Map<string, string>();
  for (const [, name, value] of source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .matchAll(/(--[\w-]+)\s*:\s*([^;{}]+);/g)) {
    if (name && value && !declarations.has(name)) declarations.set(name, value.trim());
  }
  return declarations;
}
const uiTokens = tokenDeclarations(baseTheme);
const projectTokens = computed(() => tokenDeclarations(props.themeSource ?? ''));
const tokenNames = computed(() => [
  ...new Set([...uiTokens.keys(), ...projectTokens.value.keys()]),
]);
const tokenRows = computed(() => {
  const query = tokenQuery.value.trim().toLowerCase();
  return tokenNames.value.flatMap((name) => {
    const base = uiTokens.get(name);
    const project = projectTokens.value.get(name);
    const live = liveTokens.value[name];
    const baseColor = previewTokenColor(liveBaseTokens.value[name]);
    const liveColor = previewTokenColor(live);
    return !query ||
      [name, base, project, live].some((value) => value?.toLowerCase().includes(query))
      ? [{ name, base, project, live, baseColor, liveColor }]
      : [];
  });
});
function previewTokenColor(value?: string) {
  if (
    !value ||
    !import.meta.client ||
    /^(initial|inherit|unset|revert(?:-layer)?|currentcolor)$/i.test(value)
  )
    return undefined;
  return CSS.supports('color', value) ? value : undefined;
}
watch(
  baseTokenProbe,
  (probe) => {
    if (!probe) return;
    const css = getComputedStyle(probe);
    liveBaseTokens.value = Object.fromEntries(
      [...uiTokens.keys()].map((name) => [name, css.getPropertyValue(name).trim()]),
    );
  },
  { flush: 'post' },
);
function readLiveTokens() {
  const css = getComputedStyle(document.documentElement);
  liveTokens.value = Object.fromEntries(
    tokenNames.value.map((name) => [name, css.getPropertyValue(name).trim()]),
  );
}
onMounted(() => {
  readLiveTokens();
  window.addEventListener('resize', readLiveTokens);
});
onBeforeUnmount(() => window.removeEventListener('resize', readLiveTokens));
const buttonTheme = ref<'project' | 'base'>('project');
const buttonBase = ref<HTMLElement | null>(null);
const buttonProject = ref<HTMLElement | null>(null);
const buttonRows = [
  { name: '--ui-button-background', property: 'background' },
  { name: '--ui-button-color', property: 'color' },
  { name: '--control-height', property: 'min-height' },
  { name: '--ui-button-padding-inline', property: 'padding-inline-start' },
  { name: '--ui-button-font-size', property: 'font-size' },
] as const;
const buttonValues = ref<{ base: string[]; project: string[] }>({ base: [], project: [] });
type ButtonToken = (typeof buttonRows)[number];
const buttonOverrides = ref<Record<string, string>>({});
const editingToken = ref<{ name: string; previous?: string }>();
const tokenDraft = ref('');
const tokenDraftInvalid = ref(false);
const tokenInput = ref<HTMLInputElement | null>(null);
async function editButtonToken(row: ButtonToken, index: number) {
  buttonTheme.value = 'project';
  const previous = buttonOverrides.value[row.name];
  editingToken.value = { name: row.name, previous };
  tokenDraft.value = previous ?? buttonValues.value.project[index] ?? '';
  tokenDraftInvalid.value = false;
  await nextTick();
  tokenInput.value?.select();
}
function changeButtonToken(row: ButtonToken, value: string) {
  tokenDraft.value = value;
  const assignment = value.trim();
  tokenDraftInvalid.value = Boolean(assignment && !CSS.supports(row.property, assignment));
  if (tokenDraftInvalid.value) return;
  setButtonToken(row.name, assignment || undefined);
}
function setButtonToken(name: string, value?: string) {
  const overrides = { ...buttonOverrides.value };
  if (value === undefined) delete overrides[name];
  else overrides[name] = value;
  buttonOverrides.value = overrides;
}
function finishButtonToken(cancel = false) {
  const token = editingToken.value;
  if (!token) return;
  if (cancel || tokenDraftInvalid.value) setButtonToken(token.name, token.previous);
  editingToken.value = undefined;
}

function readButtonPreview(root: HTMLElement) {
  const button = root.querySelector('button');
  if (!button) return [];
  const css = getComputedStyle(button);
  return buttonRows.map(({ property }) =>
    property === 'background'
      ? css.backgroundImage === 'none'
        ? css.backgroundColor
        : css.backgroundImage
      : css.getPropertyValue(property),
  );
}
watch(
  [buttonBase, buttonProject, buttonOverrides],
  ([base, project]) => {
    if (!base || !project) return;
    buttonValues.value = { base: readButtonPreview(base), project: readButtonPreview(project) };
  },
  { flush: 'post' },
);
useHead({
  style: [
    {
      key: 'ui-button-base-preview',
      textContent: baseTheme.replace(
        ':root',
        '[data-button-theme="base"], [data-token-values="base"]',
      ),
    },
  ],
});
// Three pages. Former tabs stay reachable: tags, tokens and theme sit on Base, the base list on Components.
const legacyTab: Record<string, string> = {
  elements: 'foundations',
  tokens: 'foundations',
  'component-theme': 'foundations',
  catalog: 'components',
};
const packageTabs: BrandbookSection[] = [
  { id: 'foundations', name: 'Base' },
  { id: 'components', name: 'Components' },
  { id: 'tools', name: 'Tools' },
];
// The site's own sections (passed as `sections`): tabs of their own, or a part of Components.
const ownSections = computed(() => {
  const ids = new Set<string>();
  return (props.sections ?? []).filter(({ id }) => {
    if (!/^[a-z][a-z0-9-]*$/.test(id) || ids.has(id)) return false;
    ids.add(id);
    return true;
  });
});
// Package page names win over a section of the same name.
const reserved = (id: string) => packageTabs.some((x) => x.id === id) || id in legacyTab;
const siteTabs = computed(() => ownSections.value.filter((x) => x.tab && !reserved(x.id)));
const siteSections = computed(() => ownSections.value.filter((x) => !x.tab));
const tabs = computed(() => [...packageTabs, ...siteTabs.value]);
// `?tab=<section id>` opens a section inside Components, filtered to Site.
const isSiteLink = (id: string) => !reserved(id) && siteSections.value.some((x) => x.id === id);
const route = useRoute();
const router = useRouter();
const tabLink = (id: string, hash = '') => ({
  path: route.path,
  query: { ...route.query, tab: id === 'foundations' ? undefined : id },
  hash,
});
const tab = computed<string>({
  get: () => {
    const id = String(route.query.tab ?? '');
    if (isSiteLink(id)) return 'components';
    return tabs.value.find((x) => x.id === (legacyTab[id] ?? id))?.id ?? 'foundations';
  },
  set: (v) => void router.replace(tabLink(v)),
});
const visitedTabs = reactive(new Set<string>([tab.value]));
// Components filter: one list, narrowed by level or by the site's own components.
const componentFilter = ref<string>(isSiteLink(String(route.query.tab ?? '')) ? 'site' : 'all');
// Shows the target of a link: a folded group opens, and a filter that hides the target is cleared.
async function reveal(hash: string) {
  const id = decodeURIComponent(hash.slice(1));
  if (!id) return;
  if (tab.value === 'components' && !document.getElementById(id)) {
    componentFilter.value = 'all';
    await nextTick();
  }
  const el = document.getElementById(id);
  const fold = el?.closest('details.fold');
  if (!el || (fold?.hasAttribute('open') ?? true)) return;
  fold?.setAttribute('open', '');
  el.scrollIntoView();
}
watch(() => route.hash, reveal, { flush: 'post' });
watch(
  () => String(route.query.tab ?? ''),
  (id) => {
    if (isSiteLink(id)) componentFilter.value = 'site';
  },
);
onMounted(() => {
  const id = String(route.query.tab ?? '');
  const former = {
    elements: 'fold-tags',
    tokens: 'fold-tokens',
    'component-theme': 'fold-controls',
  };
  const target = isSiteLink(id)
    ? `site-${id}`
    : (former[id as keyof typeof former] ?? (id === 'catalog' ? id : ''));
  if (route.hash) void reveal(route.hash);
  else if (target) {
    const el = document.getElementById(target);
    if (el instanceof HTMLDetailsElement) el.open = true;
    el?.scrollIntoView();
  }
});
watch(tab, (value) => {
  visitedTabs.add(value);
});

// Foundations. Values are read from the live theme, so a project overlay shows its own colours here.
type ColourGroup = {
  id: string;
  title: string;
  note: string;
  items: { name: string; role: string }[];
};
const colourGroups: ColourGroup[] = [
  {
    id: 'c-brand',
    title: 'Brand',
    note: 'The only block a project changes to recolour the kit.',
    items: [
      { name: '--color-brand', role: 'Primary actions, links, selected state' },
      { name: '--color-brand-contrast', role: 'Text and icons on brand' },
      { name: '--color-brand-hover', role: 'Hover of brand fills' },
      { name: '--color-accent', role: 'Secondary accent' },
      { name: '--color-accent-soft', role: 'Quiet fills: hover, selected rows, totals' },
    ],
  },
  {
    id: 'c-ink',
    title: 'Ink (text)',
    note: 'Text colours from strongest to quietest. Body text stays on ink, ink-700 or ink-600.',
    items: [
      { name: '--color-ink', role: 'Body text and headings' },
      { name: '--color-ink-700', role: 'Strong secondary text' },
      { name: '--color-ink-600', role: 'Secondary text' },
      { name: '--color-ink-500', role: 'Captions, hints' },
      { name: '--color-ink-400', role: 'Placeholder icons, never body text' },
    ],
  },
  {
    id: 'c-surface',
    title: 'Surfaces',
    note: 'Backgrounds of the page and of what sits on it.',
    items: [
      { name: '--color-paper', role: 'Page background' },
      { name: '--color-surface', role: 'Cards, inputs, dialogs' },
      { name: '--color-surface-elevated', role: 'Raised layers: menus, popovers' },
      { name: '--color-surface-muted', role: 'Code blocks, quiet panels' },
      { name: '--color-placeholder', role: 'Photo placeholder' },
    ],
  },
  {
    id: 'c-line',
    title: 'Lines',
    note: 'Borders and dividers.',
    items: [
      { name: '--color-line-soft', role: 'Faint separators inside a card' },
      { name: '--color-line', role: 'Card and table borders' },
      { name: '--color-line-strong', role: 'Input borders, dividers' },
    ],
  },
  {
    id: 'c-inverse',
    title: 'Inverse (dark bands)',
    note: 'Dark sections, footers and photo overlays. Components use them through the -on-dark modifier.',
    items: [
      { name: '--color-inverse', role: 'Dark band background' },
      { name: '--color-inverse-raised', role: 'Cards on a dark band' },
      { name: '--color-inverse-ink', role: 'Text on dark' },
      { name: '--color-inverse-ink-600', role: 'Secondary text on dark' },
      { name: '--color-inverse-line', role: 'Borders on dark' },
      { name: '--color-inverse-soft', role: 'Quiet fills on dark' },
    ],
  },
  {
    id: 'c-overlay',
    title: 'Overlays',
    note: 'Layers over photos and the page.',
    items: [
      { name: '--color-glass', role: 'Frosted panel over a photo' },
      { name: '--color-veil', role: 'Light wash over a photo' },
      { name: '--color-scrim', role: 'Dark wash for text on a photo' },
      { name: '--color-dim', role: 'Dialog backdrop' },
    ],
  },
  {
    id: 'c-feedback',
    title: 'Feedback',
    note: 'System messages only, never decoration.',
    items: [
      { name: '--color-info', role: 'Information' },
      { name: '--color-success', role: 'Confirmation' },
      { name: '--color-warning', role: 'Warning' },
      { name: '--color-danger', role: 'Errors, required marks' },
    ],
  },
];
const allColours = colourGroups.flatMap((g) => g.items);
const groupCss = (g: ColourGroup) =>
  `/* ${g.title} */\n` + g.items.map((c) => `${c.name}: ${values.value[c.name] || ''};`).join('\n');
const typeScale = [
  { tag: 'h1', token: '--heading-h1', sample: 'Page title, once per page' },
  { tag: 'h2', token: '--heading-h2', sample: 'Section heading' },
  { tag: 'h3', token: '--heading-h3', sample: 'Subsection heading' },
  { tag: 'p.lead', token: '--text-lead', sample: 'Lead paragraph under a title' },
  { tag: 'p', token: '--text-base', sample: 'Body text for reading' },
  { tag: 'small', token: '--text-sm', sample: 'Small print, captions, labels' },
  { tag: 'span', token: '--text-xs', sample: 'Tags, hints, eyebrows' },
];
const spaces = [
  '--space-1',
  '--space-2',
  '--space-3',
  '--space-4',
  '--space-6',
  '--space-8',
  '--space-12',
  '--space-16',
];
const radii = ['--radius-base', '--radius-sm', '--radius-md', '--radius-lg', '--radius-pill'];
const shadows = ['--shadow-card', '--shadow-modal'];

const values = ref<Record<string, string>>({});
onMounted(() => {
  const css = getComputedStyle(document.documentElement);
  for (const t of [...allColours, ...typeScale.map((x) => ({ name: x.token }))]) {
    values.value[t.name] = css.getPropertyValue(t.name).trim();
  }
});
// WCAG contrast against the page background (inverse colours against the dark band), measured from the live colour (hex or rgb only).
const rgb = (value = '') => {
  const hex = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const full = hex[1]!.length === 3 ? [...hex[1]!].map((c) => c + c).join('') : hex[1]!;
    const n = Number.parseInt(full, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const fn = value.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)\s*(?:[,/]\s*([\d.]+))?\)$/i);
  return fn && (fn[4] === undefined || Number(fn[4]) === 1) ? fn.slice(1, 4).map(Number) : null;
};
const lum = (c: number[]) =>
  c
    .map((v) => v / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i]!, 0);
const contrast = (name: string, against = '--color-paper') => {
  const a = rgb(values.value[name]);
  const b = rgb(values.value[against]);
  if (!a || !b) return '';
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m) as [number, number];
  return `${((x + 0.05) / (y + 0.05)).toFixed(1)}:1`;
};

// Base elements: every HTML element a page can use, with a sample, its tags and a copy button for the HTML.
// `code: true` shows the markup as text (document-level tags, or tags that may appear once per page).
// Static, trusted markup written here, never user input.
type Sample = { html: string; tags: [string, string][]; code?: boolean };
const elementGroups: { id: string; title: string; note: string; items: Sample[] }[] = [
  {
    id: 'el-document',
    title: 'Document and metadata',
    note: 'Written by the framework (app.vue, useHead, nuxt.config), never typed into a page.',
    items: [
      {
        code: true,
        html: '<!doctype html>\n<html lang="en">\n  <head>…</head>\n  <body>…</body>\n</html>',
        tags: [
          ['html', 'Root element with lang'],
          ['head', 'Document metadata'],
          ['body', 'Document content'],
        ],
      },
      {
        code: true,
        html: '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Page title · Site</title>\n<meta name="description" content="One sentence about the page.">\n<link rel="canonical" href="https://example.com/">',
        tags: [
          ['meta', 'Metadata: charset, viewport, description'],
          ['title', 'Page title, one per page'],
          ['link', 'Link to a resource: canonical, icon'],
        ],
      },
      {
        code: true,
        html: '<script type="application/ld+json">{ "@type": "Organization" }<\/script>\n<noscript>Turn on JavaScript to use the calculator.</noscript>',
        tags: [
          ['script', 'Script or structured data'],
          ['noscript', 'Fallback without JavaScript'],
        ],
      },
    ],
  },
  {
    id: 'el-structure',
    title: 'Page structure',
    note: 'One header, main and footer per page; nav for menus; article for pieces that stand alone.',
    items: [
      {
        code: true,
        html: '<body>\n  <header>…logo, nav…</header>\n  <main id="main">…sections…</main>\n  <footer>…</footer>\n</body>',
        tags: [['main', 'Main content, one per page']],
      },
      {
        html: '<nav aria-label="Example"><ul><li><a href="#el-structure">Products</a></li><li><a href="#el-structure">Pricing</a></li><li><a href="#el-structure">Contact</a></li></ul></nav>',
        tags: [
          ['nav', 'Navigation block'],
          ['ul', 'Bulleted list'],
          ['li', 'List item'],
          ['a', 'Link'],
        ],
      },
      {
        html: '<section aria-labelledby="el-sec-h"><article><hgroup><h3 id="el-sec-h">Article title</h3><p>Subtitle that belongs to the heading.</p></hgroup><p>Content that can be read on its own, apart from the rest of the page.</p><aside><p>Side note related to the article.</p></aside></article></section>',
        tags: [
          ['section', 'Page section'],
          ['article', 'Standalone content'],
          ['hgroup', 'Heading with its subtitle'],
          ['h3', 'Subsection heading'],
          ['aside', 'Side note'],
        ],
      },
      {
        html: '<header><p>Section header: short title and links.</p></header><footer><p>Section footer: contacts and legal notes.</p></footer>',
        tags: [
          ['header', 'Section header'],
          ['footer', 'Section footer'],
          ['p', 'Paragraph'],
        ],
      },
      {
        html: '<search><label for="el-search">Search</label><input id="el-search" type="search" name="q" placeholder="Type to search"></search>',
        tags: [
          ['search', 'Search block'],
          ['label', 'Field label'],
          ['input', 'Input, type=search'],
        ],
      },
      {
        html: '<address>Example Ltd<br>1 Main Street, 10001 City<br><a href="tel:+10000000000">+1 000 000 0000</a> · <a href="mailto:hello@example.com">hello@example.com</a></address>',
        tags: [
          ['address', 'Contact details'],
          ['br', 'Line break'],
          ['a', 'Link: tel and mailto'],
        ],
      },
      {
        html: '<div>Generic block with no meaning, <span>and a generic inline span</span>, for styling only.</div>',
        tags: [
          ['div', 'Generic block container'],
          ['span', 'Generic inline container'],
        ],
      },
    ],
  },
  {
    id: 'el-headings',
    title: 'Headings',
    note: 'One h1 per page (shown as code here), then h2 to h6 in order without skipping levels.',
    items: [
      { code: true, html: '<h1>Page title</h1>', tags: [['h1', 'Page title, once per page']] },
      {
        html: '<h2>Our services</h2><p>A section heading opens a block of the page. Under it goes a short paragraph that says what the section is about.</p>',
        tags: [
          ['h2', 'Section heading'],
          ['p', 'Paragraph'],
        ],
      },
      {
        html: '<h3>Full service</h3><p>A subsection inside a section: one service, one topic, one question.</p>',
        tags: [['h3', 'Subsection heading']],
      },
      {
        html: '<h4>What is included</h4><p>Used for small groups inside a subsection, such as a list of features.</p>',
        tags: [['h4', 'Level 4 heading']],
      },
      {
        html: '<h5>Contact</h5><p>Small caps: footer columns, side notes, labels over a block.</p>',
        tags: [['h5', 'Level 5 heading, small caps']],
      },
      {
        html: '<h6>Price table</h6><p>The smallest heading, in spaced capitals: over a table or a short list.</p>',
        tags: [['h6', 'Level 6 heading, the smallest']],
      },
    ],
  },
  {
    id: 'el-text',
    title: 'Text and inline meaning',
    note: 'Inline tags carry meaning, not only looks: strong for importance, em for stress, time and data for machines.',
    items: [
      {
        html: '<p class="lead">Lead paragraph: the size and line height of the text under a title.</p>',
        tags: [['p', 'Paragraph, class lead']],
      },
      {
        html: '<p>We send the <strong>final price</strong> before we start and, if anything changes, <em>we ask first</em>. See <a href="#el-text">how it works</a>.</p>',
        tags: [
          ['strong', 'Important text'],
          ['em', 'Stress emphasis'],
          ['a', 'Link'],
        ],
      },
      {
        html: '<p>Text with <b>bold</b>, <i>italic</i>, <u>annotation</u>, <s>old price</s>, <q>short quote</q> and a <dfn>defined term</dfn>. Change: <del>$120</del> <ins>$99</ins>.</p>',
        tags: [
          ['b', 'Bold without importance'],
          ['i', 'Italic without stress'],
          ['u', 'Annotation underline'],
          ['s', 'No longer accurate'],
          ['q', 'Inline quote'],
          ['dfn', 'Defined term'],
          ['del', 'Deleted text'],
          ['ins', 'Inserted text'],
        ],
      },
      {
        html: '<p><small>Tax included</small>, area 100 m<sup>2</sup>, CO<sub>2</sub>, <mark>highlighted text</mark>, <abbr title="Web Content Accessibility Guidelines">WCAG</abbr>, <cite>Style Guide 2026</cite>.</p>',
        tags: [
          ['small', 'Small print'],
          ['sup', 'Superscript'],
          ['sub', 'Subscript'],
          ['mark', 'Highlight'],
          ['abbr', 'Abbreviation with its full form'],
          ['cite', 'Title of a work'],
        ],
      },
      {
        html: '<p>Reading annotation: <ruby lang="ja">自転車<rt>じてんしゃ</rt></ruby> means bicycle.</p>',
        tags: [
          ['ruby', 'Text with a reading annotation'],
          ['rt', 'Reading or pronunciation for ruby text'],
        ],
      },
      {
        html: '<p>Delivery on <time datetime="2026-05-01">1 May</time> at <time datetime="10:00">10:00</time>. Product <data value="SKU-100">Model 100</data>.</p>',
        tags: [
          ['time', 'Date or time, machine-readable'],
          ['data', 'Value with a machine-readable code'],
        ],
      },
      {
        html: '<p>Press <kbd>Ctrl</kbd> + <kbd>C</kbd>, run <code>npm run dev</code>, output <samp>OK</samp>, formula <var>area</var> × <var>price</var>.</p>',
        tags: [
          ['kbd', 'Keyboard key'],
          ['code', 'Code fragment'],
          ['samp', 'Program output'],
          ['var', 'Variable'],
        ],
      },
      {
        html: '<p>User <bdi>إيان</bdi> booked a visit. Forced direction: <bdo dir="rtl">text</bdo>. Long word with optional<wbr>break<wbr>points.</p>',
        tags: [
          ['bdi', 'Text with its own direction'],
          ['bdo', 'Forced direction'],
          ['wbr', 'Optional line break'],
        ],
      },
    ],
  },
  {
    id: 'el-lists',
    title: 'Lists',
    note: 'ul for features, ol for steps (start and reversed change the numbers), dl for facts, menu for a toolbar.',
    items: [
      {
        html: '<ul><li>First feature.</li><li>Second feature.<ul><li>Nested detail.</li><li>Another detail.</li></ul></li><li>Third feature.</li></ul>',
        tags: [
          ['ul', 'Bulleted list'],
          ['li', 'List item'],
        ],
      },
      {
        html: '<ol><li>Choose a product.</li><li>Configure it.</li><li>Get a fixed quote.</li></ol>',
        tags: [
          ['ol', 'Numbered list'],
          ['li', 'List item'],
        ],
      },
      {
        html: '<dl><dt>Area</dt><dd>100 m²</dd><dt>Rooms</dt><dd>3</dd><dt>Lead time</dt><dd>4 to 8 weeks.</dd></dl>',
        tags: [
          ['dl', 'Description list'],
          ['dt', 'Term'],
          ['dd', 'Description'],
        ],
      },
      {
        html: '<menu><li><button type="button">Save</button></li><li><button type="button">Share</button></li><li><button type="button">Print</button></li></menu>',
        tags: [
          ['menu', 'Toolbar of actions'],
          ['button', 'Button'],
        ],
      },
    ],
  },
  {
    id: 'el-blocks',
    title: 'Quotes, code and disclosure',
    note: 'blockquote for reviews, pre for preformatted text, figure for anything with a caption, details for questions.',
    items: [
      {
        html: '<blockquote cite="https://example.com/reviews"><p>Clear process, fair price and a team that answers the same day.</p><cite>Anna R., customer</cite></blockquote>',
        tags: [
          ['blockquote', 'Block quote'],
          ['cite', 'Quote source'],
        ],
      },
      {
        html: '<pre><code>npm install\nnpm run dev</code></pre>',
        tags: [
          ['pre', 'Preformatted text'],
          ['code', 'Code fragment'],
        ],
      },
      {
        html: '<figure><svg viewBox="0 0 24 24" width="56" height="56" role="img" aria-label="Circle inside a square" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="4" y="4" width="16" height="16" rx="2"/><circle cx="12" cy="12" r="4"/></svg><figcaption>A figure with an SVG and its caption.</figcaption></figure>',
        tags: [
          ['figure', 'Figure'],
          ['svg', 'Vector graphic'],
          ['rect', 'SVG rectangle'],
          ['circle', 'SVG circle'],
          ['figcaption', 'Figure caption'],
        ],
      },
      {
        html: '<details><summary>Do I need a permit?</summary><p>It depends on the city. We help with the paperwork.</p></details>',
        tags: [
          ['details', 'Disclosure block'],
          ['summary', 'Disclosure heading'],
        ],
      },
      {
        html: '<p>Text above the break.</p><hr><p>Text below the break.</p>',
        tags: [['hr', 'Thematic break']],
      },
    ],
  },
  {
    id: 'el-tables',
    title: 'Tables',
    note: 'Tables are for data only, never for layout. caption names the table, th scope tells readers what a cell belongs to.',
    items: [
      {
        html: '<table><caption>Prices without tax</caption><thead><tr><th scope="col">Service</th><th scope="col">Time</th><th scope="col">Price</th></tr></thead><tbody><tr><td>Express</td><td>45 min</td><td>$35</td></tr><tr><td>Full</td><td>2 h</td><td>$80</td></tr></tbody><tfoot><tr><th scope="row">Example total</th><td colspan="2">$115</td></tr></tfoot></table>',
        tags: [
          ['table', 'Table'],
          ['caption', 'Table caption'],
          ['thead', 'Table head'],
          ['tbody', 'Table body'],
          ['tfoot', 'Table footer'],
          ['tr', 'Table row'],
          ['th', 'Header cell'],
          ['td', 'Data cell'],
        ],
      },
    ],
  },
  {
    id: 'el-forms',
    title: 'Forms',
    note: 'Every field has a label; related fields share a fieldset with a legend. Components FIELD-01 and SELECT-01 build on these.',
    items: [
      {
        html: '<form onsubmit="return false"><fieldset><legend>Contact</legend><label for="el-name">Name</label><input id="el-name" name="name" autocomplete="name" placeholder="Your name"><label for="el-msg">Message</label><textarea id="el-msg" name="message" placeholder="How can we help?"></textarea></fieldset></form>',
        tags: [
          ['form', 'Form'],
          ['fieldset', 'Group of fields'],
          ['legend', 'Group title'],
          ['label', 'Field label'],
          ['input', 'Input'],
          ['textarea', 'Multi-line field'],
        ],
      },
      {
        html: '<label for="el-select">Plan</label><select id="el-select"><optgroup label="Monthly"><option>Basic</option><option>Pro</option></optgroup><optgroup label="Yearly"><option>Basic yearly</option></optgroup></select>',
        tags: [
          ['select', 'Drop-down list'],
          ['optgroup', 'Group of options'],
          ['option', 'Option'],
        ],
      },
      {
        html: '<p><label><input type="checkbox" checked> Checkbox</label> <label><input type="radio" name="el-r" checked> Radio A</label> <label><input type="radio" name="el-r"> Radio B</label></p><p><label for="el-range">Range</label><input id="el-range" type="range" min="0" max="10" value="6"></p>',
        tags: [['input', 'Input: checkbox, radio, range']],
      },
      {
        html: '<label for="el-city">City</label><input id="el-city" list="el-cities" placeholder="Start typing"><datalist id="el-cities"><option value="Berlin"></option><option value="Madrid"></option><option value="Paris"></option></datalist>',
        tags: [['datalist', 'Suggestions for an input']],
      },
      {
        html: '<p>Upload <progress value="70" max="100">70%</progress> · Storage <meter value="0.6">60%</meter> · Total <output>$99</output></p>',
        tags: [
          ['progress', 'Progress of a task'],
          ['meter', 'Value within a range'],
          ['output', 'Result of a calculation'],
        ],
      },
      {
        html: '<p><button type="button">Button</button> <button type="button" disabled>Disabled</button></p>',
        tags: [['button', 'Native button (component: BTN-01)']],
      },
    ],
  },
  {
    id: 'el-media',
    title: 'Media and embeds',
    note: 'Images always carry width, height and alt. picture switches sources; video and audio need controls and captions.',
    items: [
      {
        code: true,
        html: '<picture>\n  <source srcset="/photo.avif" type="image/avif">\n  <img src="/photo.jpg" alt="What the photo shows" width="1200" height="800" loading="lazy">\n</picture>',
        tags: [
          ['picture', 'Responsive image'],
          ['source', 'Alternative source'],
          ['img', 'Image'],
        ],
      },
      {
        code: true,
        html: '<video controls width="1280" height="720" poster="/poster.jpg">\n  <source src="/clip.mp4" type="video/mp4">\n  <track kind="captions" src="/clip.vtt" srclang="en" label="English">\n</video>\n<audio controls src="/sound.mp3"></audio>',
        tags: [
          ['video', 'Video'],
          ['track', 'Captions track'],
          ['audio', 'Audio'],
        ],
      },
      {
        code: true,
        html: '<iframe src="https://www.example.com/embed" title="What the embed shows" width="560" height="315" loading="lazy"></iframe>\n<canvas width="300" height="150"></canvas>',
        tags: [
          ['iframe', 'Embedded page, always with title'],
          ['canvas', 'Drawing surface'],
        ],
      },
      {
        code: true,
        html: '<dialog open>\n  <p>Native dialog. Component MODAL-01 uses it.</p>\n</dialog>',
        tags: [['dialog', 'Dialog window']],
      },
    ],
  },
];
// One row per tag for the index table, in order of first appearance.
const tagIndex = computed(() => {
  const seen = new Map<string, string>();
  for (const g of elementGroups)
    for (const it of g.items) for (const [t, d] of it.tags) if (!seen.has(t)) seen.set(t, d);
  return [...seen].map(([tag, desc]) => ({ tag, desc }));
});
const tagQuery = ref('');
const tagRows = computed(() => {
  const q = tagQuery.value.trim().toLowerCase();
  return q
    ? tagIndex.value.filter((r) => r.tag.includes(q) || r.desc.toLowerCase().includes(q))
    : tagIndex.value;
});
// Each example lists the documented tags after the tab content mounts.
const usage = ref<HTMLElement | null>(null);
const showTags = ref(false);
const tagDesc = computed<Record<string, string>>(() =>
  Object.fromEntries(tagIndex.value.map((r) => [r.tag, r.desc])),
);
const usageTags = ref<string[][]>([]);
watch(
  usage,
  (root) => {
    const rows = root?.querySelectorAll<HTMLElement>('.tagged > .sample') ?? [];
    usageTags.value = [...rows].map((row) => {
      const tags = [...row.querySelectorAll<HTMLElement>('*')].map((element) =>
        element.tagName.toLowerCase(),
      );
      return [...new Set(tags)].filter((tag) => tag in tagDesc.value);
    });
  },
  { flush: 'post' },
);
// Hovering a tag chip outlines the matching elements in its sample.
const hlOff = (event: Event) => {
  (event.currentTarget as HTMLElement)
    .querySelectorAll('.sample .-hl')
    .forEach((element) => element.classList.remove('-hl'));
};
const hlOn = (event: Event) => {
  hlOff(event);
  const chip = (event.target as HTMLElement).closest<HTMLElement>('[data-tag]');
  if (!chip) return;
  chip
    .closest('.tagged')
    ?.querySelectorAll<HTMLElement>(`.sample ${chip.dataset.tag}`)
    .forEach((element) => element.classList.add('-hl'));
};

// Components: one entry per pattern ID. Name, description, classes and usage are what the copy buttons give.
type Level = 'atom' | 'molecule' | 'organism' | 'extra' | 'site';
type Entry = {
  id: string;
  name: string;
  level: Level;
  component: string;
  classes: string;
  description: string;
  usage: string;
  btn?:
    | 'default'
    | 'primary'
    | 'secondary'
    | 'bright'
    | 'light'
    | 'outline'
    | 'ghost'
    | 'transparent'
    | 'link';
  matrix?: string;
  block?: SiteBlock;
};
// The site's own components, found by the Nuxt module (nuxt/site-blocks.mjs)
type SiteBlock = {
  name: string;
  file: string;
  description: string;
  props: { name: string; required: boolean }[];
  load: () => Promise<Component>;
};
const catalog: Entry[] = [
  {
    id: 'ICON-01',
    name: 'Line icon',
    level: 'atom',
    component: 'UiIcon',
    classes: 'icon',
    description:
      'Line icon on a 24px grid, 1.5 stroke, colour from currentColor. Decorative unless label is set.',
    usage: '<UiIcon name="check" />',
  },
  {
    id: 'BTN-01',
    name: 'Button',
    level: 'atom',
    component: 'UiButton',
    classes: 'btn',
    description: 'The ordinary button uses the theme’s base color and the shared control height.',
    usage: '<UiButton>Continue</UiButton>',
    btn: 'default',
  },
  {
    id: 'BTN-07',
    name: 'Primary button',
    level: 'atom',
    component: 'UiButton',
    classes: 'btn -primary',
    description: 'Emphasizes the main action in a group.',
    usage: '<UiButton variant="primary">Get started</UiButton>',
    btn: 'primary',
  },
  {
    id: 'BTN-02',
    name: 'Secondary button',
    level: 'atom',
    component: 'UiButton',
    classes: 'btn -secondary',
    description: 'Second action of equal weight: a soft fill without a border.',
    usage: '<UiButton variant="secondary">Compare</UiButton>',
    btn: 'secondary',
  },
  {
    id: 'BTN-08',
    name: 'Bright button',
    level: 'atom',
    component: 'UiButton',
    classes: 'btn -bright',
    description: 'High-emphasis treatment using the theme’s bright button tokens.',
    usage: '<UiButton variant="bright">See offer</UiButton>',
    btn: 'bright',
  },
  {
    id: 'BTN-09',
    name: 'Light button',
    level: 'atom',
    component: 'UiButton',
    classes: 'btn -light',
    description: 'Light-surface treatment using the theme’s light button tokens.',
    usage: '<UiButton variant="light">See details</UiButton>',
    btn: 'light',
  },
  {
    id: 'BTN-03',
    name: 'Outline button',
    level: 'atom',
    component: 'UiButton',
    classes: 'btn -outline',
    description: 'Secondary action next to a primary one; the border darkens on hover.',
    usage: '<UiButton variant="outline">Learn more</UiButton>',
    btn: 'outline',
  },
  {
    id: 'BTN-04',
    name: 'Ghost button',
    level: 'atom',
    component: 'UiButton',
    classes: 'btn -ghost',
    description: 'Quiet action in toolbars, cards and dialogs; a fill appears only on hover.',
    usage: '<UiButton variant="ghost">Cancel</UiButton>',
    btn: 'ghost',
  },
  {
    id: 'BTN-05',
    name: 'Link button',
    level: 'atom',
    component: 'UiButton',
    classes: 'btn -link',
    description: 'Action that reads as a link inside text or under a card.',
    usage: '<UiButton variant="link" @click="showTerms">Read the terms</UiButton>',
    btn: 'link',
  },
  {
    id: 'BTN-10',
    name: 'Transparent button',
    level: 'atom',
    component: 'UiButton',
    classes: 'btn -transparent',
    description: 'Button-sized action without a resting fill; hover uses the theme surface token.',
    usage: '<UiButton variant="transparent">More options</UiButton>',
    btn: 'transparent',
  },
  {
    id: 'BTN-06',
    name: 'Button with icon, square and full width',
    level: 'atom',
    component: 'UiButton',
    classes: 'btn -square, -block',
    description:
      'Icon before or after the label (UiIcon in the slot), icon-only square with aria-label, and full width for phones and forms.',
    usage: '<UiButton square aria-label="Search"><UiIcon name="search" /></UiButton>',
  },
  {
    id: 'BTN-11',
    name: 'Shapes: every colour as a pill and a rectangle',
    level: 'atom',
    component: 'UiButton',
    classes: 'btn -pill, -rect',
    description:
      'The shape is separate from the colour. Without shape a button takes --ui-button-radius, so one line in the theme sets the shape of the whole site.',
    usage: '<UiButton variant="primary" shape="rect">Get started</UiButton>',
  },
  {
    id: 'BTN-12',
    name: 'A variant of the site',
    level: 'atom',
    component: 'UiButton',
    classes: 'btn -tinted -custom, buttons-tinted',
    description:
      'A colour the package does not have. Copy the sample into the site’s CSS and change its colours: the same rule makes one button or, as a class of a section, all its default and primary buttons.',
    usage: '<UiButton variant="tinted">Book a visit</UiButton>',
  },
  {
    id: 'TAG-01',
    name: 'Tag',
    level: 'atom',
    component: 'UiTag',
    classes: 'tag -solid, -outline, -small, -on-dark',
    description:
      'Short label or category: solid, outline or muted; small or medium; a link when href is set; on dark.',
    usage: '<UiTag variant="outline">New</UiTag>',
    matrix: 'TAG',
  },
  {
    id: 'COPY-01',
    name: 'Copy button',
    level: 'atom',
    component: 'UiCopyButton',
    classes: 'copy-button, -text, -done',
    description: 'Copies a value to the clipboard and announces the result to screen readers.',
    usage: '<UiCopyButton value="hello@example.com" label="email" />',
  },
  {
    id: 'CHECK-01',
    name: 'Checkbox',
    level: 'atom',
    component: 'UiCheckbox',
    classes: 'check, -checked, -disabled',
    description: 'Native checkbox with a custom box.',
    usage: '<UiCheckbox v-model="agree" label="I agree" />',
  },
  {
    id: 'SWITCH-01',
    name: 'Switch',
    level: 'atom',
    component: 'UiSwitch',
    classes: 'switch, -on, -disabled',
    description: 'On/off toggle with role="switch" for settings that apply at once.',
    usage: '<UiSwitch v-model="on" label="Notifications" />',
  },
  {
    id: 'IMG-01',
    name: 'Image',
    level: 'atom',
    component: 'UiImg',
    classes: 'img',
    description: 'Image with width and height so the box is reserved; lazy unless priority.',
    usage: '<UiImg src="/photo.webp" alt="What it shows" :width="1200" :height="800" />',
  },
  {
    id: 'MEDIA-01',
    name: 'Media frame',
    level: 'atom',
    component: 'UiMedia',
    classes: 'media, -empty, -round, -captioned; caption',
    description:
      'Photo cropped to a ratio, or a grey placeholder until the photo exists. The caption stays outside the crop, so it is never cut.',
    usage: '<UiMedia alt="Product photo" ratio="16 / 9" caption="What it shows" />',
  },
  {
    id: 'EDGEMARK-01',
    name: 'Edge mark',
    level: 'atom',
    component: 'UiEdgeMark',
    classes: 'edge-mark, -start, -center; check',
    description:
      'Sign of the chosen block, on its top border and half outside, so it takes no room from the text: options, plans, payment methods, tabs. The block has position: relative.',
    usage: '<UiEdgeMark v-if="chosen" />',
  },
  {
    id: 'FIELD-01',
    name: 'Text field',
    level: 'molecule',
    component: 'UiField',
    classes: 'field, -error',
    description: 'Label, input or textarea, hint and an error after the field is left.',
    usage: '<UiField v-model="email" kind="email" label="Email" required />',
  },
  {
    id: 'SELECT-01',
    name: 'Select',
    level: 'molecule',
    component: 'UiSelect',
    classes: 'select, -error',
    description: 'Native select with a label, placeholder and an error after the field is left.',
    usage: '<UiSelect v-model="plan" label="Plan" :options="plans" required />',
  },
  {
    id: 'CHIPS-01',
    name: 'Chips',
    level: 'molecule',
    component: 'UiChips',
    classes: 'chips -soft, -segment, -tile, -small, -on-dark; chip -on',
    description:
      'Pick one or several options: pills, soft chips, a segmented track or icon tiles; small or medium; light or dark.',
    usage: '<UiChips v-model="size" legend="Size" :options="sizes" variant="segment" />',
    matrix: 'CHIPS',
  },
  {
    id: 'ALERT-01',
    name: 'Alert',
    level: 'molecule',
    component: 'UiAlert',
    classes: 'alert -success, -warning, -danger',
    description: 'Feedback block; danger is announced as an alert, the rest as status.',
    usage: '<UiAlert tone="success" title="Saved">Your changes are saved.</UiAlert>',
  },
  {
    id: 'SPECS-01',
    name: 'Specs',
    level: 'molecule',
    component: 'UiSpecs',
    classes: 'specs',
    description: 'Key facts as value and label pairs.',
    usage: "<UiSpecs :items=\"[{ value: '100 m²', label: 'Area' }]\" />",
  },
  {
    id: 'PRICEBOX-01',
    name: 'Price box',
    level: 'molecule',
    component: 'UiPriceBox',
    classes: 'pbox, -card, -selected',
    description:
      'Base and extras lines over a total box; money formatted with Intl. With the selected prop it is one of several plans, and the chosen one carries the edge mark.',
    usage:
      '<UiPriceBox base-label="Base" :base="900" extras-label="Extras" :extras="120" total-label="Total" :total="1020" />',
  },
  {
    id: 'STEPPER-01',
    name: 'Stepper',
    level: 'molecule',
    component: 'UiStepper',
    classes: 'stepper, step -done',
    description: 'Numbered steps of a flow; done steps show a check.',
    usage: '<UiStepper :steps="steps" :current="1" label="Checkout" />',
  },
  {
    id: 'TIMELINE-01',
    name: 'Timeline',
    level: 'molecule',
    component: 'UiTimeline',
    classes: 'tline',
    description: 'Numbered road of steps with a title and a short text each.',
    usage: "<UiTimeline :items=\"[{ title: 'Call', text: 'We talk about the goal.' }]\" />",
  },
  {
    id: 'FAQ-01',
    name: 'Accordion (FAQ)',
    level: 'molecule',
    component: 'UiAccordion',
    classes: 'faq, -plain, -accent; item, q, a',
    description:
      'Questions that open one at a time: opening one closes the rest. Native details, keyboard and screen-reader friendly.',
    usage: '<UiAccordion :items="[{ q: \'How long?\', a: \'Same day.\' }]" :open="0" />',
  },
  {
    id: 'COUNTER-01',
    name: 'Counter (− / +)',
    level: 'molecule',
    component: 'UiCounter',
    classes: 'counter -inner, -small, -on-dark; btn, input',
    description:
      'A bounded number with − and +: guests, quantity, rooms. Arrow keys change it, typing is clamped to min and max.',
    usage: '<UiCounter v-model="guests" label="Guests" :min="0" :max="10" />',
    matrix: 'COUNTER',
  },
  {
    id: 'TABS-01',
    name: 'Tabs',
    level: 'molecule',
    component: 'UiTabs',
    classes: 'tabs -pill, -small, -on-dark; tab',
    description:
      'Switch between views of one block (plan, specs, photos). Arrow keys move between tabs; panels stay in the page.',
    usage: '<UiTabs v-model="view" :tabs="tabs" label="Product views" />',
    matrix: 'TABS',
  },
  {
    id: 'BREADCRUMB-01',
    name: 'Breadcrumb',
    level: 'molecule',
    component: 'UiBreadcrumb',
    classes: 'crumbs -pill, -on-dark; link',
    description:
      'Where the page sits in the site. The last item is the current page and not a link.',
    usage: "<UiBreadcrumb :items=\"[{ label: 'Home', href: '/' }, { label: 'Services' }]\" />",
    matrix: 'CRUMBS',
  },
  {
    id: 'SLIDERNAV-01',
    name: 'Slider controls',
    level: 'molecule',
    component: 'UiSliderNav',
    classes: 'slider-nav -numbered, -small, -on-dark; dot, arrow, toggle',
    description:
      'Navigation for any slider: dots and arrows, numbers, arrows only or dots only; small; on dark. A slider that turns by itself adds the pause button with v-model:playing.',
    usage: '<UiSliderNav v-model="index" v-model:playing="playing" :count="5" />',
    matrix: 'SLIDER',
  },
  {
    id: 'LANG-01',
    name: 'Language picker',
    level: 'molecule',
    component: 'UiLangPicker',
    classes:
      'lang-picker -full, -inline, -up, -on-dark; current, panel, head, list, language, flag, note, soon',
    description:
      'Two menus in one: short, or full with codes, flags, notes and the languages that come later. The links keep the visitor on the same page. Opens without JavaScript; not shown while the site has one language.',
    usage: '<UiLangPicker :languages="languages" :current="locale" :go="navigateTo" />',
  },
  {
    id: 'TIP-01',
    name: 'Tip on hover',
    level: 'extra',
    component: 'UiTips',
    classes: 'tip',
    description:
      'One for the whole site, in app.vue. An icon button shows its aria-label by itself; data-tip shows a text of its own. On hover, on keyboard focus and, for data-tip, by a tap.',
    usage: '<UiTips />',
  },
  {
    id: 'CURSOR-01',
    name: 'Pointer with a label',
    level: 'extra',
    component: 'UiCursor',
    classes: 'cursor; text, picture',
    description:
      'Over a picture or a card the arrow becomes a large label, a picture or any look of the site. One for the whole site, in app.vue. For a mouse only: a finger and a keyboard use the link as it is.',
    usage: '<UiCursor />',
  },
  {
    id: 'PAGENAV-01',
    name: 'Page navigation',
    level: 'molecule',
    component: 'UiPageNav',
    classes: 'page-nav; row, link, -top',
    description:
      'The sections of a long page on one line that stays in reach, the one being read marked, and a way back to the top. It finds the sections itself.',
    usage: '<UiPageNav />',
  },
  {
    id: 'SEARCH-01',
    name: 'Site search',
    level: 'organism',
    component: 'UiSearch',
    classes: 'site-search -collapsed, -open; opener, form, query, results, status, list, result',
    description:
      'Results as you type from a list the site gives. Accents, plurals and a mistyped letter do not matter. With collapsed a magnifier turns the header row into the field.',
    usage: '<UiSearch collapsed :entries="pages" action="/search" :go="navigateTo" />',
  },
  {
    id: 'SLIDER-01',
    name: 'Slider',
    level: 'organism',
    component: 'UiSlider',
    classes: 'slider -single; track, slides, slide, bar, action',
    description:
      'A strip to swipe, with the next slide seen at the edge when they do not all fit. With seconds it turns by itself and has a pause button.',
    usage: '<UiSlider :items="offers" label="Offers" v-slot="{ item }">{{ item.title }}</UiSlider>',
  },
  {
    id: 'GRID-01',
    name: 'Card grid',
    level: 'organism',
    component: 'UiCardGrid',
    classes: 'cards, -cols-3, -cols-4',
    description: 'Equal columns of cards that adapt to their available width.',
    usage: '<UiCardGrid :columns="3">…cards…</UiCardGrid>',
  },
  {
    id: 'MODAL-01',
    name: 'Modal',
    level: 'organism',
    component: 'UiModal',
    classes: 'modal -small, -wide, -read, -side, -bottom; cover, head, body, foot',
    description:
      'Native dialog with a blurred page behind: dialog, confirm, reading, wide form, side panel, bottom sheet and with a photo.',
    usage: '<UiModal :open="open" title="Contact us" @close="open = false">…</UiModal>',
  },
  {
    id: 'LIGHTBOX-01',
    name: 'Lightbox',
    level: 'organism',
    component: 'UiLightbox',
    classes: 'lightbox',
    description: 'Photo full screen with zoom; keys + - 0; focus returns to the opener.',
    usage: '<UiLightbox :open="open" src="/photo.webp" alt="…" @close="open = false" />',
  },
  {
    id: 'CONSENT-01',
    name: 'Cookie consent',
    level: 'organism',
    component: 'UiConsent',
    classes: 'consent; panel, title, text, list, item, note, actions',
    description:
      'Bar at the bottom of the page: reject, settings and accept with the same weight. Categories start off; Escape rejects.',
    usage:
      '<UiConsent v-model:open="settings" title="Cookies" :categories="[{ id: \'analytics\', label: \'Analytics\' }]" @consent="load">…</UiConsent>',
  },
];
// A site component in the same card and the same list as the package's. The site can show it with a slot of its name.
const kebab = (name: string) => name.replace(/\B([A-Z])/g, '-$1').toLowerCase();
const siteBlocks = (useNuxtApp().$aiallUiSite ?? []) as SiteBlock[];
const siteEntries: Entry[] = siteBlocks.map((block) => {
  const original = catalog.find((e) => e.component === block.name);
  const needed = block.props.filter((prop) => prop.required);
  return {
    id: `SITE-${block.name}`,
    name: block.name,
    level: 'site',
    component: block.name,
    classes: '',
    description:
      block.description ||
      (original
        ? `The site’s own version of ${original.id}, used instead of the package’s.`
        : 'No description yet: start the file with a comment that says what the block is for.'),
    usage: `<${[block.name, ...needed.map((prop) => `:${kebab(prop.name)}="…"`)].join(' ')} />`,
    block,
  };
});
const entries = [...catalog, ...siteEntries];
// A block runs only when asked to: it may read data, move or cover the page.
const shownBlocks = shallowReactive<Record<string, Component>>({});
const showBlock = (block: SiteBlock) => {
  shownBlocks[block.name] = defineAsyncComponent(block.load);
};
const levels: { id: Level; name: string; note: string }[] = [
  { id: 'atom', name: 'Atoms', note: 'Smallest parts: one job, no other components inside.' },
  {
    id: 'molecule',
    name: 'Molecules',
    note: 'A few atoms working together as one control or block.',
  },
  {
    id: 'organism',
    name: 'Organisms',
    note: 'Complete pieces of a page: grids, dialogs, viewers.',
  },
  {
    id: 'extra',
    name: 'Extras',
    note: 'Optional touches for the whole site: one line in app.vue, then an attribute where it is wanted.',
  },
  {
    id: 'site',
    name: 'Site',
    note: 'The site’s own blocks. New files in its components folder appear here by themselves.',
  },
];
// Button system: sizes and every state, shown on a light surface and on a dark band.
const btnSizes = [
  { size: 'small', label: 'Small', note: 'Uses --control-height-small' },
  { size: 'md', label: 'Default', note: 'Uses --control-height' },
  { size: 'big', label: 'Big', note: 'Uses --control-height-big' },
] as const;
const btnStates = [
  { id: 'default', label: 'Default', cls: '', attrs: '', code: '', note: 'At rest.' },
  {
    id: 'hover',
    code: ':hover',
    label: 'Hover',
    cls: '-hover',
    attrs: '',
    note: 'Pointer over: fill or border shifts one step.',
  },
  {
    id: 'active',
    code: ':active',
    label: 'Active',
    cls: '-active',
    attrs: '',
    note: 'Pressed: moves 1 px down, 98% scale.',
  },
  {
    id: 'focus',
    code: ':focus-visible',
    label: 'Focus',
    cls: '-focus',
    attrs: '',
    note: 'Keyboard focus: 2 px ring, 2 px offset.',
  },
  {
    id: 'disabled',
    code: 'disabled',
    label: 'Disabled',
    cls: '',
    attrs: ' disabled',
    note: '45% opacity, not clickable.',
  },
  {
    id: 'loading',
    code: 'loading',
    label: 'Loading',
    cls: '',
    attrs: ' loading',
    note: 'Spinner, aria-busy, not clickable.',
  },
] as const;
const btnShapes = [
  { shape: 'pill', label: 'Pill' },
  { shape: 'rect', label: 'Rectangle' },
] as const;
const btnColours = catalog.flatMap((e) => (e.btn && e.btn !== 'link' ? [e.btn] : []));
const tintedCss = `/* One button: <UiButton variant="tinted">. All buttons of a section: class="buttons-tinted" on it. */
.btn.-tinted,
.buttons-tinted {
  --ui-button-background: color-mix(in srgb, var(--color-brand) 14%, var(--color-surface));
  --ui-button-color: var(--color-ink);
  --ui-button-hover-background: color-mix(in srgb, var(--color-brand) 26%, var(--color-surface));
  --ui-button-hover-color: var(--color-ink);
  --ui-button-radius: var(--radius-md);

  /* primary buttons of the section */
  --ui-button-primary-background: var(--ui-button-background);
  --ui-button-primary-color: var(--ui-button-color);
  --ui-button-primary-hover-background: var(--ui-button-hover-background);
  --ui-button-primary-hover-color: var(--ui-button-hover-color);
}
`;
useHead({ style: [{ key: 'ui-button-tinted', textContent: tintedCss }] });
// What a state's copy button gives: the attribute for disabled/loading, the CSS selector for the rest.
const stateCopy = (variant: string, st: (typeof btnStates)[number], dark = false) =>
  st.attrs
    ? btnTag(variant, `${dark ? ' on-dark' : ''}${st.attrs}`)
    : `.btn${variant === 'default' ? '' : `.-${variant}`}${dark ? '.-on-dark' : ''}${st.code}`;
const btnTag = (variant: string, extra = '') =>
  `<UiButton${variant === 'default' ? '' : ` variant="${variant}"`}${extra}>Label</UiButton>`;

const card = (e: Entry) =>
  [
    `${e.id} · ${e.name}`,
    e.description,
    `Component: ${e.component}`,
    e.block ? `File: ${e.block.file}` : `Classes: ${e.classes}`,
    `Usage: ${e.usage}`,
  ].join('\n');
const catalogMarkdown = computed(
  () =>
    '| ID | Name | Level | Component | Classes | Description |\n|---|---|---|---|---|---|\n' +
    entries
      .map(
        (e) =>
          `| ${e.id} | ${e.name} | ${e.level} | ${e.component} | ${e.classes && `\`${e.classes}\``} | ${e.description} |`,
      )
      .join('\n'),
);
const quickQuery = ref('');
const quickHover = ref(false);
const quickFocus = ref(false);
const quickRequested = ref(false);
const quickInput = ref<HTMLInputElement | null>(null);
const quickButton = ref<HTMLButtonElement | null>(null);
const quickExpanded = computed(() => quickHover.value || quickFocus.value || quickRequested.value);
// One search for the whole page: pages, components, blocks and sections of the site, icons, tokens, tags and tools.
type Hit = {
  kind: string;
  title: string;
  keys: string;
  text?: string;
  tab: string;
  hash: string;
  open?: () => void;
};
const hits = computed<Hit[]>(() => [
  ...tabs.value.map((x) => ({ kind: 'Page', title: x.name, keys: x.id, tab: x.id, hash: '' })),
  ...siteSections.value.map((x) => ({
    kind: 'Site',
    title: x.name,
    keys: x.id,
    tab: 'components',
    hash: `site-${x.id}`,
  })),
  ...entries.map((e) => ({
    kind: e.block ? 'Site' : e.id,
    title: e.block ? spaced(e.name) : e.name,
    keys: `${e.id} ${e.component} ${spaced(e.component)} ${e.classes}`,
    text: e.block ? `${e.description} ${e.block.file}` : e.description,
    tab: 'components',
    hash: e.id,
  })),
  ...baseToc.map((x) => ({
    kind: 'Base',
    title: x.name,
    keys: '',
    tab: 'foundations',
    hash: x.id,
  })),
  ...icons.map((name) => ({
    kind: 'Icon',
    title: name,
    keys: 'icon',
    tab: 'components',
    hash: `icon-${name}`,
  })),
  ...tokenNames.value.map((name) => ({
    kind: 'Token',
    title: name,
    keys: 'token variable',
    text: projectTokens.value.get(name) ?? uiTokens.get(name),
    tab: 'foundations',
    hash: 'theme-tokens',
    open: () => (tokenQuery.value = name),
  })),
  ...tagIndex.value.map((x) => ({
    kind: 'Tag',
    title: `<${x.tag}>`,
    keys: 'tag',
    text: x.desc,
    tab: 'foundations',
    hash: 'el-index',
    open: () => (tagQuery.value = x.tag),
  })),
  ...devTools.map((x) => ({
    kind: 'Tool',
    title: x.name,
    keys: 'developer tool',
    text: x.note,
    tab: 'tools',
    hash: `t-${x.id}`,
  })),
]);
// "UiCardGrid" is also found by "card" and "grid"
const spaced = (name: string) => name.replace(/([a-z\d])([A-Z])/g, '$1 $2');
const QUICK = 12;
const quickFound = computed(() => searchEntries(hits.value, quickQuery.value));
const quickResults = computed(() => quickFound.value.slice(0, QUICK));
const quickStatus = computed(() => {
  const count = quickFound.value.length;
  if (!count) return 'Nothing found';
  return count > QUICK ? `${QUICK} of ${count}, type more to narrow` : `${count} found`;
});
function hoverQuick(event: PointerEvent) {
  if (event.pointerType === 'mouse') quickHover.value = true;
}
async function openQuick() {
  quickRequested.value = true;
  await nextTick();
  quickInput.value?.focus();
}
function closeQuick() {
  quickFocus.value = false;
  quickHover.value = false;
  quickRequested.value = false;
  quickQuery.value = '';
  quickButton.value?.focus();
}
async function jumpTo(hit: Hit) {
  closeQuick();
  hit.open?.();
  const hash = hit.hash && `#${hit.hash}`;
  await router.replace(tabLink(hit.tab, hash));
  await nextTick();
  if (!hash) return window.scrollTo({ top: 0 });
  await reveal(hash);
  document.getElementById(hit.hash)?.scrollIntoView();
}
// Arrow keys go through the results; up from the first one is the field again.
function moveInResults(event: KeyboardEvent) {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  const finder = event.currentTarget as HTMLElement;
  if (!step || !quickResults.value.length) return;
  event.preventDefault();
  const stops = [quickInput.value!, ...finder.querySelectorAll<HTMLElement>('.results button')];
  const next = stops.indexOf(document.activeElement as HTMLElement) + step;
  stops[Math.max(0, Math.min(stops.length - 1, next))]?.focus();
}
const catalogQuery = ref('');
const catalogRows = computed(() => {
  const q = catalogQuery.value.trim().toLowerCase();
  return q
    ? entries.filter((e) =>
        `${Object.values(e).join(' ')} ${e.block?.file ?? ''}`.toLowerCase().includes(q),
      )
    : entries;
});

// Fixed menu (top right): the same tabs and on-page links, reachable from anywhere on the page.
// Native popover: Escape and a click outside close it; picking a tab or a link closes it too.
const menu = ref<HTMLElement | null>(null);
const closeMenu = () => menu.value?.hidePopover?.();
const pick = (id: string) => {
  tab.value = id;
  closeMenu();
  window.scrollTo({ top: 0 });
};

// How much to show, for people who only want to look: View (demos), Info (+ names, classes, code), Full (+ copy).
const detail = ref('Full');
watch(detail, (v) => {
  try {
    localStorage.setItem('ui-bb-detail', String(v));
  } catch {
    // Not remembered in private mode.
  }
});
onMounted(() => {
  try {
    const saved = localStorage.getItem('ui-bb-detail');
    if (saved === 'View' || saved === 'Info') detail.value = saved;
  } catch {
    // Storage blocked: stay on Full.
  }
});
// Developer tools controls: the same shared state UiDevTools uses, so the menu and the page switch it together.
const {
  visible: gridOn,
  mode: gridMode,
  cols: gridCols,
  button: gridButton,
  rhythm,
  outlines,
  size,
  audit,
} = useUiDevTools();
const toolState: Record<string, Ref<boolean>> = { rhythm, outlines, size, audit };
const devTools = [
  {
    id: 'grid',
    name: 'Layout grid',
    key: 'G',
    switch: '',
    note: 'Columns inside the page container, to check that blocks start and end on the grid. A dashed line runs one base step outside the columns.',
    checks: [
      '12, 16 or 24 columns inside the content container of the page',
      'the container is found by itself; data-dev-grid names it when the button says "no container"',
      '--grid-gutter between columns',
      'dashed edge --grid-edge outside them',
    ],
  },
  {
    id: 'rhythm',
    name: 'Baseline rhythm',
    key: 'R',
    switch: 'Show horizontal lines every --rhythm-step',
    note: 'Horizontal lines every base step from the top of the content, scrolling with it, to check vertical spacing: text, cards and gaps should sit on them.',
    checks: ['line every --rhythm-step (8 px by default)', 'paddings and gaps in multiples of it'],
  },
  {
    id: 'outlines',
    name: 'Outlines',
    key: 'O',
    switch: 'Outline every element',
    note: 'A thin outline on every element, to see boxes, stray wrappers and anything that overflows.',
    checks: ['every element outlined', 'overflow and empty wrappers become visible'],
  },
  {
    id: 'size',
    name: 'Viewport size',
    key: 'S',
    switch: 'Show width × height and breakpoint',
    note: 'A corner badge with the window size and the breakpoint, to test layouts at 375, 768 and 1280.',
    checks: ['bands at 480, 768, 1024, 1280 and 1440 px', 'the same scale as the CSS'],
  },
  {
    id: 'audit',
    name: 'Visual check',
    key: 'A',
    switch: 'Mark problems in red and list them',
    note: 'Marks in red what the page is missing for accessibility and SEO, with the reason on hover, and lists it in a panel; click an item to scroll to it.',
    checks: [
      'image without alt, width or height',
      'link or button without a name, link without href',
      'field without a label',
      'heading that skips a level, not exactly one h1',
      'duplicate id',
      'title 10–60 and description 50–160 characters, canonical, lang',
    ],
  },
];
// the same state UiDevTools uses: the columns and the steps 0 → 12 → 16 → 24 → 0 (gridCols above is the same ref)
const gridColsShared = gridCols;
const cycleGrid = () => {
  const steps = [0, 12, 16, 24];
  gridColsShared.value = steps[(steps.indexOf(gridColsShared.value) + 1) % steps.length] ?? 0;
};
const gridColsLabel = computed({
  get: () => (gridCols.value ? String(gridCols.value) : 'Off'),
  set: (v: string) => (gridCols.value = Number(v) || 0),
});

const baseToc = [
  { id: 'colours', name: 'Colours' },
  ...colourGroups.map((g) => ({ id: g.id, name: g.title })),
  { id: 'type', name: 'Type' },
  { id: 'space', name: 'Space, radius, shadow' },
  { id: 'el-usage', name: 'Tags' },
  ...elementGroups.map((g) => ({ id: g.id, name: g.title })),
  { id: 'el-index', name: 'All tags' },
  { id: 'theme-tokens', name: 'Theme tokens' },
  { id: 'shared-controls', name: 'Shared controls' },
];
const toc = computed(() => {
  if (tab.value === 'foundations') return baseToc;
  if (tab.value === 'components')
    return [
      ...levels
        .filter((l) => showsLevel(l.id) && entries.some((e) => e.level === l.id))
        .map((l) => ({ id: `lvl-${l.id}`, name: l.name })),
      ...(showsLevel('site')
        ? siteSections.value.map((x) => ({ id: `site-${x.id}`, name: x.name }))
        : []),
      { id: 'catalog', name: 'Full list' },
    ];
  if (tab.value === 'tools')
    return [
      ...(galleryLink ? [{ id: 't-gallery', name: 'Source gallery' }] : []),
      { id: 't-about', name: 'About' },
      ...devTools.map((t) => ({ id: `t-${t.id}`, name: t.name })),
      { id: 't-settings', name: 'Setting and shortcuts' },
    ];
  return [];
});

// A site block that fails to render shows its own message card instead of breaking the panel.
const SiteSlot = defineComponent({
  props: { name: { type: String, required: true } },
  setup(props, { slots }) {
    const failed = ref('');
    onErrorCaptured((err) => {
      failed.value = err instanceof Error ? err.message : String(err);
      return false;
    });
    const failedCard = () =>
      h('div', { class: 'block-error', role: 'alert' }, [
        h('p', { class: 'label' }, `Could not show ${props.name}`),
        h('p', { class: 'note' }, failed.value),
      ]);
    return () => {
      if (failed.value) return failedCard();
      try {
        return slots.default?.() ?? null;
      } catch (err) {
        failed.value = err instanceof Error ? err.message : String(err);
        return failedCard();
      }
    };
  },
});

// A site version is matched by the card's ID, or by its component name for the first card of that component.
function variantName(e: { id: string; component: string }, slots: Record<string, unknown>) {
  if (slots[e.id]) return e.id;
  const first = catalog.find((x) => x.component === e.component);
  return first?.id === e.id && slots[e.component] ? e.component : '';
}

const showsLevel = (level: Level) => ['all', level].includes(componentFilter.value);
const componentFilters = computed(() => [
  { id: 'all', name: 'All' },
  ...levels
    .filter((l) => l.id !== 'site' || siteEntries.length || siteSections.value.length)
    .map((l) => ({ id: l.id, name: l.name })),
]);

const samplePages = [
  {
    title: 'Restaurant',
    text: 'Menu of the day',
    keys: 'food bar',
    hint: 'Menu and hours',
    to: '#SEARCH-01',
  },
  {
    title: 'Swimming pool',
    text: 'Season and prices',
    hint: 'June to September',
    to: '#SEARCH-01',
  },
  {
    title: 'Become a member',
    text: 'Fees and benefits',
    keys: 'join',
    hint: 'Fees',
    to: '#SEARCH-01',
  },
  { title: 'Castaño hall', text: 'Rooms to hire', hint: 'Up to 80 people', to: '#SEARCH-01' },
];
const sampleLanguages = [
  { code: 'es', href: '#LANG-01' },
  { code: 'en', href: '#LANG-01' },
  { code: 'uk', href: '#LANG-01', note: 'Home page only' },
  { code: 'fr', soon: true },
  { code: 'de', soon: true },
];
const manyLanguages = 'es en uk fr de it pt nl pl ro cs sv'
  .split(' ')
  .map((code, i) => (i < 6 ? { code, href: '#LANG-01' } : { code, soon: true }));
// the tips are one for the site: where it has them already, the card does not add others
const ownTips = ref(false);
const ownCursor = ref(false);
onMounted(() => {
  ownTips.value = !document.querySelector('.tip[popover]');
  ownCursor.value = !document.querySelector('.cursor[popover]');
});
const sampleCursor =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><circle cx="48" cy="48" r="46" fill="white" stroke="black" stroke-width="2"/><path d="M42 62a20 20 0 100-40 20 20 0 000 40zM57 57l16 16M34 42h16M42 34v16" fill="none" stroke="black" stroke-width="4" stroke-linecap="round"/></svg>',
  );
const cursorSamples = [
  { name: 'Buy the photo', code: 'data-cursor="Buy"', attrs: { 'data-cursor': 'Buy' } },
  {
    name: 'Enlarge the photo',
    code: 'data-cursor-image="/zoom.svg"',
    attrs: { 'data-cursor-image': sampleCursor },
  },
];
const sampleSections = [
  { id: 'PAGENAV-01', label: 'This card' },
  { id: 'lvl-organism', label: 'Organisms' },
  { id: 'lvl-site', label: 'Site' },
  { id: 'catalog', label: 'Full list' },
];
// Live demo state.
const demo = reactive({
  agree: true,
  notify: false,
  fields: {} as Record<string, string>,
  email: '',
  plan: '',
  city: '',
  extras: ['Delivery'] as string[],
  slide: 1,
  num: 0,
  payment: 'card',
  lightbox: false,
  consent: false,
  consentOpen: false,
  consentChoice: '',
});
// Forgets the demo's choice and mounts the bar again, as on a first visit.
async function askConsent() {
  try {
    localStorage.removeItem('ui-consent-demo');
  } catch {
    // storage is blocked: the bar asks anyway
  }
  demo.consent = false;
  demo.consentChoice = '';
  await nextTick();
  demo.consent = true;
}
const chipVariants = [
  {
    id: 'pill',
    name: 'Pills',
    legend: 'Size',
    note: 'outlined pills, selected is filled',
    options: ['S', 'M', 'L', 'XL'],
    usage: '<UiChips v-model="size" legend="Size" :options="[\'S\', \'M\', \'L\']" />',
  },
  {
    id: 'soft',
    name: 'Soft',
    legend: 'Filter',
    note: 'no border, for filters in lists',
    options: ['All', 'New', 'Sale', 'Popular'],
    usage:
      '<UiChips v-model="filter" legend="Filter" :options="filters" variant="soft" hide-legend />',
  },
  {
    id: 'segment',
    name: 'Segment',
    legend: 'Period',
    note: 'one shared track, always one choice',
    options: ['Week', 'Month', 'Year'],
    usage: '<UiChips v-model="period" legend="Period" :options="periods" variant="segment" />',
  },
  {
    id: 'tile',
    name: 'Tiles',
    legend: 'Category',
    note: 'icon over label, equal width, scrolls on phones',
    options: [],
    usage:
      '<UiChips v-model="cat" legend="Category" :options="cats" variant="tile"><template #icon="{ option }"><UiIcon :name="option.icon" /></template></UiChips>',
  },
] as const;
const tileOptions = [
  { value: 'search', label: 'Search', icon: 'search' },
  { value: 'image', label: 'Photos', icon: 'image' },
  { value: 'info', label: 'Guides', icon: 'info' },
  { value: 'plus', label: 'New', icon: 'plus' },
];
// Final HTML of the live demos (what the browser gets, not the Vue tag): the root's classes and its markup,
// read once after mount from wrappers marked data-html="key".
const rendered = reactive<Record<string, { cls: string; html: string }>>({});
const cleanHtml = (el: Element) =>
  el.outerHTML
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\s(?:data-v-[a-z0-9]+|data-html)(?:="[^"]*")?/g, '');
onMounted(() =>
  nextTick(() =>
    document.querySelectorAll<HTMLElement>('[data-html]').forEach((w) => {
      const el = w.firstElementChild;
      if (el)
        rendered[w.dataset.html!] = { cls: `.${[...el.classList].join('.')}`, html: cleanHtml(el) };
    }),
  ),
);
// Variant matrices: every variant of a component in its own row of equal cells (sizes, states, dark), each cell
// labelled, with its final class and copy buttons for the class, the HTML and the Vue tag.
type MCell = {
  key: string;
  label: string;
  note: string;
  props: Record<string, unknown>;
  cls?: string;
  dark?: boolean;
  text?: string;
  vue: string;
};
type MVariant = {
  id: string;
  name: string;
  cls: string;
  note: string;
  comp: Component;
  model?: boolean;
  tile?: boolean;
  wide?: boolean;
  cells: MCell[];
};
type CellSpec = [
  label: string,
  note: string,
  props: Record<string, unknown>,
  vueAttrs: string,
  cls?: string,
  dark?: boolean,
];
const cellsFrom = (
  prefix: string,
  base: Record<string, unknown>,
  vue: (attrs: string) => string,
  specs: CellSpec[],
  text?: string,
): MCell[] =>
  specs.map(([label, note, props, attrs, cls, dark], i) => ({
    key: `m-${prefix}-${i}`,
    label,
    note,
    props: { ...base, ...props },
    cls,
    dark,
    text,
    vue: vue(attrs),
  }));
const standard = (sizes = true): CellSpec[] => [
  ['Default', 'Default size.', {}, ''],
  ...(sizes
    ? ([
        ['Small', 'Compact size for dense blocks.', { size: 'small' }, ' size="small"'],
      ] as CellSpec[])
    : []),
  ['Hover', 'Pointer over: border or fill shifts one step.', {}, '', '-hover'],
  ['Focus', 'Keyboard focus: 2 px ring.', {}, '', '-focus'],
];
const onDark: CellSpec = [
  'On dark',
  'For dark bands, footers and photos.',
  { onDark: true },
  ' on-dark',
  '',
  true,
];

const chipMatrix: MVariant[] = chipVariants.map((v) => {
  const options = v.id === 'tile' ? tileOptions.slice(0, 2) : v.options.slice(0, 3);
  const first = typeof options[0] === 'string' ? options[0] : options[0]!.value;
  return {
    id: v.id,
    name: v.name,
    cls: `.chips${v.id === 'pill' ? '' : `.-${v.id}`}`,
    note: v.note,
    comp: UiChips,
    model: true,
    tile: v.id === 'tile',
    wide: true,
    cells: cellsFrom(
      `chips-${v.id}`,
      { legend: v.legend, options, variant: v.id, hideLegend: true, modelValue: first },
      (a) => v.usage.replace('<UiChips', `<UiChips${a}`),
      [
        ...standard(),
        ['Disabled', 'Not clickable, 45% opacity.', { disabled: true }, ' disabled'],
        onDark,
      ],
    ),
  };
});
const tagMatrix: MVariant[] = (['solid', 'outline', 'muted'] as const).map((id) => ({
  id,
  name: id[0]!.toUpperCase() + id.slice(1),
  cls: `.tag${id === 'muted' ? '' : `.-${id}`}`,
  note: {
    solid: 'strongest: status, “New”',
    outline: 'neutral: categories',
    muted: 'quiet: metadata, counts',
  }[id],
  comp: UiTag,
  cells: cellsFrom(
    `tag-${id}`,
    { variant: id },
    (a) => `<UiTag variant="${id}"${a}>New</UiTag>`,
    [
      ['Medium', 'Default size.', {}, ''],
      ['Small', 'Inside cards and tables.', { size: 'small' }, ' size="small"'],
      ['Link', 'A tag that links to its category.', { href: '#TAG-01' }, ' href="/category"'],
      ['Hover', 'Pointer over a link tag.', { href: '#TAG-01' }, ' href="/category"', '-hover'],
      [
        'Focus',
        'Keyboard focus on a link tag.',
        { href: '#TAG-01' },
        ' href="/category"',
        '-focus',
      ],
      onDark,
    ],
    'New',
  ),
}));
const counterMatrix: MVariant[] = (['outline', 'inner'] as const).map((id) => ({
  id,
  name: id === 'outline' ? 'Outline' : 'Inner',
  cls: `.counter${id === 'outline' ? '' : `.-${id}`}`,
  note:
    id === 'outline'
      ? 'round − and + around the value'
      : 'one pill with the buttons inside, for forms',
  comp: UiCounter,
  model: true,
  cells: cellsFrom(
    `counter-${id}`,
    { label: 'Guests', min: 0, max: 10, variant: id, modelValue: 2 },
    (a) => `<UiCounter v-model="guests" label="Guests" :min="0" :max="10" variant="${id}"${a} />`,
    [
      ...standard(),
      ['At minimum', '− is disabled at min, + at max.', { modelValue: 0 }, ''],
      ['Disabled', 'Whole control off.', { disabled: true }, ' disabled'],
      onDark,
    ],
  ),
}));
const sliderMatrix: MVariant[] = [
  {
    id: 'dots',
    name: 'Dots and arrows',
    note: 'default: position dots and both arrows',
    props: {},
    attrs: '',
  },
  {
    id: 'numbered',
    name: 'Numbered',
    note: 'numbers instead of dots, for few slides',
    props: { numbered: true },
    attrs: ' numbered',
  },
  {
    id: 'arrows',
    name: 'Arrows only',
    note: 'for long rows where dots would not fit',
    props: { dots: false },
    attrs: ' :dots="false"',
  },
  {
    id: 'dots-only',
    name: 'Dots only',
    note: 'for swipe sliders on phones',
    props: { arrows: false },
    attrs: ' :arrows="false"',
  },
  {
    id: 'playing',
    name: 'With pause',
    note: 'for a slider that turns by itself, with useTurns',
    props: { playing: true },
    attrs: ' v-model:playing="playing"',
  },
].map((v) => ({
  id: v.id,
  name: v.name,
  cls: '.slider-nav',
  note: v.note,
  comp: UiSliderNav,
  model: true,
  wide: v.id === 'playing',
  cells: cellsFrom(
    `slider-${v.id}`,
    { count: 4, modelValue: 1, ...v.props },
    (a) => `<UiSliderNav v-model="index" :count="4"${v.attrs}${a} />`,
    [
      ...standard(),
      [
        'First, no loop',
        'Without loop the previous arrow is off at the start.',
        { modelValue: 0, loop: false },
        ' :loop="false"',
      ],
      onDark,
    ],
  ),
}));
const tabsMatrix: MVariant[] = (['underline', 'pill'] as const).map((id) => ({
  id,
  name: id === 'underline' ? 'Underline' : 'Pill',
  cls: `.tabs${id === 'underline' ? '' : `.-${id}`}`,
  note:
    id === 'underline'
      ? 'a line under the active tab, for content views'
      : 'a track with a filled tab, for modes',
  comp: UiTabs,
  model: true,
  wide: true,
  cells: cellsFrom(
    `tabs-${id}`,
    {
      tabs: [
        { id: 'plan', label: 'Plan' },
        { id: 'specs', label: 'Specs' },
        { id: 'photos', label: 'Photos' },
      ],
      label: 'Product views',
      variant: id,
      modelValue: 'plan',
    },
    (a) => `<UiTabs v-model="view" :tabs="tabs" label="Product views" variant="${id}"${a} />`,
    [...standard(), onDark],
  ),
}));
const crumbMatrix: MVariant[] = (['plain', 'pill'] as const).map((id) => ({
  id,
  name: id === 'plain' ? 'Plain' : 'Pill',
  cls: `.crumbs${id === 'plain' ? '' : `.-${id}`}`,
  note: id === 'plain' ? 'slashes, under the page header' : 'a frosted pill, over a hero photo',
  comp: UiBreadcrumb,
  wide: true,
  cells: cellsFrom(
    `crumbs-${id}`,
    {
      items: [
        { label: 'Home', href: '#BREADCRUMB-01' },
        { label: 'Services', href: '#BREADCRUMB-01' },
        { label: 'Full service' },
      ],
      variant: id,
    },
    (a) => `<UiBreadcrumb :items="crumbs" variant="${id}"${a} />`,
    [['Default', 'The last item is the current page.', {}, ''], onDark],
  ),
}));
const matrices: Record<string, MVariant[]> = {
  CHIPS: chipMatrix,
  TAG: tagMatrix,
  COUNTER: counterMatrix,
  SLIDER: sliderMatrix,
  TABS: tabsMatrix,
  CRUMBS: crumbMatrix,
};
const cellModel = reactive<Record<string, unknown>>({});
const bindCell = (v: MVariant, c: MCell) => {
  if (!v.model) return c.props;
  if (!(c.key in cellModel)) cellModel[c.key] = c.props.modelValue;
  return {
    ...c.props,
    modelValue: cellModel[c.key],
    'onUpdate:modelValue': (x: unknown) => (cellModel[c.key] = x),
    ...('playing' in c.props && {
      playing: cellModel[`${c.key}-playing`] ?? c.props.playing,
      'onUpdate:playing': (x: unknown) => (cellModel[`${c.key}-playing`] = x),
    }),
  };
};
const modalTypes = [
  {
    id: 'dialog',
    name: 'Dialog',
    cls: '.modal',
    note: 'Default: a short form or a message, centred.',
    title: 'Write to us',
    props: { eyebrow: 'Contact', lead: 'We answer within one working day.' },
    vue: '<UiModal :open="open" title="Write to us" @close="open = false">…<template #foot>…</template></UiModal>',
  },
  {
    id: 'confirm',
    name: 'Confirm',
    cls: '.modal.-small',
    note: 'Small and centred text: one question, two actions.',
    title: 'Delete this item?',
    props: { size: 'small' },
    vue: '<UiModal :open="open" size="small" title="Delete this item?" @close="open = false">…</UiModal>',
  },
  {
    id: 'read',
    name: 'Reading',
    cls: '.modal.-read',
    note: 'A narrow column for terms and long text.',
    title: 'Terms',
    props: { size: 'read' },
    vue: '<UiModal :open="open" size="read" title="Terms" @close="open = false">…</UiModal>',
  },
  {
    id: 'wide',
    name: 'Wide form',
    cls: '.modal.-wide',
    note: 'Two columns of fields: booking, request.',
    title: 'Book a visit',
    props: { size: 'wide', lead: 'Pick a plan and a day; we confirm by phone.' },
    vue: '<UiModal :open="open" size="wide" title="Book a visit" @close="open = false">…</UiModal>',
  },
  {
    id: 'side',
    name: 'Side panel',
    cls: '.modal.-side',
    note: 'Slides in from the right: filters, cart, menu.',
    title: 'Filters',
    props: { placement: 'side' },
    vue: '<UiModal :open="open" placement="side" title="Filters" @close="open = false">…</UiModal>',
  },
  {
    id: 'bottom',
    name: 'Bottom sheet',
    cls: '.modal.-bottom',
    note: 'Rises from the bottom: actions on phones.',
    title: 'Share',
    props: { placement: 'bottom' },
    vue: '<UiModal :open="open" placement="bottom" title="Share" @close="open = false">…</UiModal>',
  },
  {
    id: 'image',
    name: 'With photo',
    cls: '.modal',
    note: 'A photo across the top: offers, announcements.',
    title: 'Spring service',
    props: { eyebrow: 'Offer' },
    vue: '<UiModal :open="open" :image="photo" title="Spring service" @close="open = false">…</UiModal>',
  },
];
const openModal = ref('');
const currentModal = computed(() => {
  const m = modalTypes.find((x) => x.id === openModal.value);
  return m ? { ...m, props: m.id === 'image' ? { ...m.props, image: photo } : m.props } : undefined;
});
const fieldDemos = [
  {
    label: 'Name',
    kind: 'text',
    autocomplete: 'name',
    placeholder: 'Anna Ruiz',
    hint: undefined,
    required: true,
    error: 'Enter your name',
    why: 'A realistic name shows first and last name are both welcome.',
  },
  {
    label: 'Email',
    kind: 'email',
    autocomplete: 'email',
    placeholder: 'name@example.com',
    hint: 'We reply within a day.',
    required: true,
    error: 'Enter an email like name@example.com',
    why: 'Shows the format; example.com is reserved for examples.',
  },
  {
    label: 'Phone',
    kind: 'tel',
    autocomplete: 'tel',
    placeholder: '+34 600 000 000',
    hint: 'With the country code.',
    required: false,
    error: 'Enter a phone number',
    why: 'Shows the country code and digit groups.',
  },
  {
    label: 'Website',
    kind: 'url',
    autocomplete: 'url',
    placeholder: 'https://example.com',
    hint: undefined,
    required: false,
    error: 'Enter an address starting with https://',
    why: 'Shows that https:// is part of the address.',
  },
  {
    label: 'Search',
    kind: 'search',
    autocomplete: 'off',
    placeholder: 'e.g. brake repair',
    hint: undefined,
    required: false,
    error: 'Check this field',
    why: 'Says what can be searched, with one example.',
  },
  {
    label: 'Message',
    kind: 'textarea',
    autocomplete: 'off',
    placeholder: 'e.g. Brakes squeak in the rain',
    hint: 'A sentence or two is enough.',
    required: false,
    error: 'Check this field',
    why: 'A real example helps more than “Your message”.',
  },
] as const;
const cities = [
  { value: 'madrid', label: 'Madrid' },
  { value: 'sevilla', label: 'Sevilla' },
  { value: 'valencia', label: 'Valencia' },
];
const faqItems = [
  {
    q: 'How long does a full service take?',
    a: 'Most services are ready the same day; the express service takes under an hour.',
  },
  {
    q: 'Do I pay before or after?',
    a: 'After. You get a fixed price before we start and pay when you pick it up.',
  },
  {
    q: 'What if you find another problem?',
    a: 'We call you first and only do extra work you approve.',
  },
];
const faqVariants = [
  {
    id: 'card',
    name: 'Cards',
    note: 'each question in its own card',
    usage: '<UiAccordion :items="faq" />',
  },
  {
    id: 'plain',
    name: 'Plain',
    note: 'lines between questions, for long lists',
    usage: '<UiAccordion :items="faq" variant="plain" />',
  },
  {
    id: 'accent',
    name: 'Accent',
    note: 'the open question is filled',
    usage: '<UiAccordion :items="faq" variant="accent" />',
  },
] as const;
const plans = [
  { value: 'basic', label: 'Basic' },
  { value: 'pro', label: 'Pro' },
  { value: 'team', label: 'Team' },
];
const payments = [
  { id: 'card', name: 'Card', text: 'Paid at once.' },
  { id: 'transfer', name: 'Bank transfer', text: 'Within three days, by invoice.' },
  { id: 'cash', name: 'Cash', text: 'On delivery.' },
];
const steps = ['Product', 'Options', 'Details', 'Confirm'];
const road = [
  { title: 'Call', text: 'We talk about the goal and the budget.' },
  { title: 'Plan', text: 'A fixed plan and price in writing.' },
  { title: 'Build', text: 'Work in weekly steps you can see.' },
  { title: 'Launch', text: 'Release, checks and handover.' },
];
const photo =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9d9d9"/><stop offset="1" stop-color="#8c8c8c"/></linearGradient></defs><rect width="1200" height="800" fill="url(#g)"/><circle cx="860" cy="260" r="110" fill="#f2f2f2"/><path d="M0 800 L380 380 L640 640 L820 470 L1200 800Z" fill="#595959"/></svg>',
  );
const icons = [
  'check',
  'copy',
  'close',
  'plus',
  'minus',
  'chevron-down',
  'chevron-left',
  'chevron-right',
  'arrow-right',
  'info',
  'search',
  'image',
] as const;
</script>

<template>
  <main id="main" class="bb" :class="`-detail-${detail.toLowerCase()}`">
    <header class="intro kithead">
      <div class="heading">
        <div
          class="controls"
          :class="{ '-searching': quickExpanded }"
          role="group"
          aria-label="Brandbook controls"
        >
          <button
            type="button"
            class="control"
            aria-label="Settings"
            title="Settings"
            popovertarget="bb-menu"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path
                d="M10 3h4l.5 2.4 1.7.9 2.3-.8 2 3.5-1.8 1.6v2l1.8 1.6-2 3.5-2.3-.8-1.7.9L14 20h-4l-.5-2.2-1.7-.9-2.3.8-2-3.5 1.8-1.6v-2L3.5 9l2-3.5 2.3.8 1.7-.9L10 3Z"
              />
              <circle cx="12" cy="11.5" r="2.5" />
            </svg>
          </button>
          <div
            class="finder"
            :class="{ '-expanded': quickExpanded }"
            @pointerenter="hoverQuick"
            @pointerleave="quickHover = false"
            @focusout="
              (event: FocusEvent) => {
                if (!(event.currentTarget as Node).contains(event.relatedTarget as Node | null)) {
                  quickFocus = false;
                  quickRequested = false;
                  quickQuery = '';
                }
              }
            "
            @keydown.esc.stop="closeQuick"
            @keydown="moveInResults"
          >
            <button
              ref="quickButton"
              type="button"
              class="control"
              aria-label="Search"
              title="Search"
              aria-controls="brandbook-search"
              :aria-expanded="quickExpanded"
              @click="openQuick"
            >
              <UiIcon name="search" />
            </button>
            <input
              id="brandbook-search"
              ref="quickInput"
              v-model="quickQuery"
              class="quick"
              type="search"
              placeholder="Search everything"
              aria-label="Search components, site blocks, icons and tokens"
              :inert="!quickExpanded"
              @focus="quickFocus = true"
              @keydown.enter.prevent="quickResults[0] && jumpTo(quickResults[0])"
            />
            <div v-if="quickFocus && quickQuery.trim()" class="results">
              <p class="found" role="status">{{ quickStatus }}</p>
              <button
                v-for="hit in quickResults"
                :key="`${hit.kind} ${hit.hash} ${hit.title}`"
                type="button"
                @click="jumpTo(hit)"
              >
                <code>{{ hit.kind }}</code> {{ hit.title }}
              </button>
            </div>
          </div>
        </div>
        <p class="eyebrow">@ai.all/ui · DS7</p>
        <h1 class="title">Brandbook</h1>
      </div>
      <nav class="links rail" role="tablist" aria-label="Brandbook pages">
        <NuxtLink
          v-for="x in tabs"
          :id="`tab-${x.id}`"
          :key="x.id"
          :to="tabLink(x.id)"
          replace
          role="tab"
          class="link"
          :aria-selected="tab === x.id"
          :aria-controls="`panel-${x.id}`"
        >
          {{ x.name }}
        </NuxtLink>
      </nav>
    </header>
    <nav id="bb-menu" ref="menu" popover class="menu kit-drawer" aria-label="Brandbook settings">
      <div class="drawer-head">
        <h2>Settings</h2>
        <button
          type="button"
          class="drawer-close"
          aria-label="Close settings"
          popovertarget="bb-menu"
          popovertargetaction="hide"
        >
          <UiIcon name="close" />
        </button>
      </div>
      <div class="drawer-fields">
        <label class="setting">
          <span>Info</span>
          <select v-model="detail" aria-label="How much information to show">
            <option>View</option>
            <option>Info</option>
            <option>Full</option>
          </select>
        </label>
        <label v-if="gridOn" class="setting">
          <span>Grid</span>
          <select v-model="gridColsLabel" aria-label="Layout grid columns">
            <option>Off</option>
            <option>12</option>
            <option>16</option>
            <option>24</option>
          </select>
        </label>
        <UiSwitch v-if="gridOn" v-model="gridButton" label="Grid button on the page" />
        <button
          type="button"
          class="menu-item"
          @click="
            closeMenu();
            openQuick();
          "
        >
          Search
        </button>
        <button type="button" class="menu-item" @click="pick('tools')">Tools</button>
      </div>
      <p class="label">Pages</p>
      <ul class="menu-list">
        <li v-for="x in tabs" :key="x.id">
          <button
            type="button"
            class="menu-item"
            :aria-current="tab === x.id ? 'page' : undefined"
            @click="pick(x.id)"
          >
            {{ x.name }}
          </button>
        </li>
      </ul>
      <p v-if="toc.length" class="label">On this page</p>
      <ul v-if="toc.length" class="menu-list">
        <li v-for="x in toc" :key="x.id">
          <a class="menu-item" :href="`#${x.id}`" @click="closeMenu">{{ x.name }}</a>
        </li>
      </ul>
      <a class="menu-item -top" href="#main" @click="closeMenu">Back to top</a>
    </nav>

    <div
      v-for="x in tabs.filter((entry) => !visitedTabs.has(entry.id))"
      :id="`panel-${x.id}`"
      :key="x.id"
      :aria-labelledby="`tab-${x.id}`"
      role="tabpanel"
      hidden
    />

    <!-- Foundations -->
    <div
      v-if="visitedTabs.has('foundations')"
      v-show="tab === 'foundations'"
      id="panel-foundations"
      role="tabpanel"
      aria-labelledby="tab-foundations"
    >
      <nav class="jump" aria-label="Base sections">
        <a href="#colours">Colours</a>
        <a href="#type">Type</a>
        <a href="#space">Space</a>
        <a href="#fold-tags">Tags</a>
        <a href="#fold-tokens">Theme tokens</a>
        <a href="#fold-controls">Shared controls</a>
      </nav>
      <section id="colours" class="sec">
        <h2 class="h">Colours</h2>
        <p class="note">
          Monochrome by default. A project changes the brand block in its <code>theme.css</code>;
          this page reads the live values, so it always shows the current theme. Contrast is
          measured against the page background, inverse colours against the dark band.
        </p>
        <section v-for="g in colourGroups" :id="g.id" :key="g.id" class="group">
          <div class="row group-head">
            <h3 class="h3">{{ g.title }}</h3>
            <UiCopyButton
              :value="groupCss(g)"
              :label="`${g.title} colours as CSS`"
              text="Copy group"
            />
          </div>
          <p class="note">{{ g.note }}</p>
          <ul class="swatches">
            <li v-for="c in g.items" :key="c.name" class="swatch">
              <span class="chip" :style="{ background: `var(${c.name})` }" />
              <span class="swatch-meta">
                <span class="row">
                  <code>{{ c.name }}</code>
                  <UiCopyButton :value="`var(${c.name})`" :label="`variable ${c.name}`" />
                </span>
                <span class="row">
                  <small>{{ values[c.name] || '…' }}</small>
                  <UiCopyButton
                    v-if="values[c.name]"
                    :value="values[c.name]!"
                    :label="`value of ${c.name}`"
                  />
                  <small
                    v-if="contrast(c.name, g.id === 'c-inverse' ? '--color-inverse' : undefined)"
                    class="muted"
                    >·
                    {{
                      contrast(c.name, g.id === 'c-inverse' ? '--color-inverse' : undefined)
                    }}</small
                  >
                </span>
                <small class="muted">{{ c.role }}</small>
              </span>
            </li>
          </ul>
        </section>
      </section>

      <section id="type" class="sec">
        <h2 class="h">Type</h2>
        <p class="note">
          Font: <code>--font-sans</code> for text, <code>--font-display</code> for headings,
          <code>--font-mono</code> for code.
        </p>
        <div class="font-pair">
          <div>
            <p class="font-display">Workshop and care</p>
            <p>Regular maintenance keeps your bike ready for the next ride.</p>
          </div>
          <div>
            <p class="font-display">Book a service</p>
            <p>Choose a time and tell us what your bike needs.</p>
          </div>
        </div>
        <div v-for="t in typeScale" :key="t.token" class="type">
          <p
            class="type-sample"
            :style="{
              fontSize: `var(${t.token})`,
              fontWeight: t.tag.startsWith('h') ? 'var(--font-weight-heading)' : undefined,
            }"
          >
            {{ t.sample }}
          </p>
          <span class="row">
            <code>{{ t.tag }} · {{ t.token }}</code>
            <UiCopyButton :value="`var(${t.token})`" :label="`variable ${t.token}`" />
          </span>
        </div>
      </section>

      <section id="space" class="sec">
        <h2 class="h">Space, radius, shadow</h2>
        <div class="cols">
          <div>
            <h3 class="h3">Space</h3>
            <ul class="list">
              <li v-for="s in spaces" :key="s">
                <span class="bar" :style="{ width: `var(${s})` }" /><code>{{ s }}</code>
                <UiCopyButton :value="`var(${s})`" :label="`variable ${s}`" />
              </li>
            </ul>
          </div>
          <div>
            <h3 class="h3">Radius</h3>
            <ul class="list">
              <li v-for="r in radii" :key="r">
                <span class="box" :style="{ borderRadius: `var(${r})` }" /><code>{{ r }}</code>
                <UiCopyButton :value="`var(${r})`" :label="`variable ${r}`" />
              </li>
            </ul>
          </div>
          <div>
            <h3 class="h3">Shadow</h3>
            <ul class="list">
              <li v-for="s in shadows" :key="s">
                <span class="box -white" :style="{ boxShadow: `var(${s})` }" /><code>{{ s }}</code>
                <UiCopyButton :value="`var(${s})`" :label="`variable ${s}`" />
              </li>
            </ul>
          </div>
        </div>
      </section>

      <!-- Tags, tokens and shared controls, folded -->
      <details id="fold-tags" class="fold">
        <summary class="fold-title">Tags</summary>
        <section id="el-usage" class="sec">
          <h2 class="h">In use <code class="id">TEXT-01</code></h2>
          <p class="note">
            A sample page made only of plain HTML elements and <code>base.css</code>. Every block
            lists its tags in the right margin with what each is for; hover a tag to outline it in
            the text.
          </p>
          <UiSwitch v-model="showTags" label="Outline every element" />
          <div ref="usage" class="usage" :class="{ '-tags': showTags }">
            <div
              class="tagged"
              @mouseover="hlOn"
              @focusin="hlOn"
              @mouseleave="hlOff"
              @focusout="hlOff"
            >
              <div class="sample">
                <nav aria-label="Breadcrumb">
                  <ol class="crumbs">
                    <li><a href="#el-usage">Home</a></li>
                    <li><a href="#el-usage">Services</a></li>
                    <li aria-current="page">Full service</li>
                  </ol>
                </nav>
              </div>
              <div class="tag-list">
                <span v-for="t in usageTags[0]" :key="t" class="tagline"
                  ><code :data-tag="t" tabindex="0">&lt;{{ t }}&gt;</code> {{ tagDesc[t] }}</span
                >
              </div>
            </div>
            <div
              class="tagged"
              @mouseover="hlOn"
              @focusin="hlOn"
              @mouseleave="hlOff"
              @focusout="hlOff"
            >
              <div class="sample">
                <hgroup>
                  <h2>Full service in one visit</h2>
                  <p class="lead">
                    We check, clean and adjust everything, then hand it back ready to use. The price
                    is fixed before we start.
                  </p>
                </hgroup>
              </div>
              <div class="tag-list">
                <span v-for="t in usageTags[1]" :key="t" class="tagline"
                  ><code :data-tag="t" tabindex="0">&lt;{{ t }}&gt;</code> {{ tagDesc[t] }}</span
                >
              </div>
            </div>
            <div
              class="tagged"
              @mouseover="hlOn"
              @focusin="hlOn"
              @mouseleave="hlOff"
              @focusout="hlOff"
            >
              <div class="sample">
                <p>
                  A full service is the simplest way to keep things running: one visit, one
                  <dfn>fixed price</dfn>, no surprises. We <strong>check every part</strong>,
                  replace only what is worn and tell you <em>before</em> we touch anything that
                  costs extra. Most customers come back once a year, usually in
                  <time datetime="2026-03">March</time>, before the busy season starts.
                </p>
                <p>
                  Prices on this page include <abbr title="Value-added tax">VAT</abbr>. Parts are
                  charged separately and listed in your report, for example a new chain at
                  <data value="24">$24</data> or brake pads at <data value="18">$18</data>. If you
                  prefer, we keep the old parts for you to see.
                  <mark>Booking a day ahead</mark> usually gets you a same-day slot.
                </p>
              </div>
              <div class="tag-list">
                <span v-for="t in usageTags[2]" :key="t" class="tagline"
                  ><code :data-tag="t" tabindex="0">&lt;{{ t }}&gt;</code> {{ tagDesc[t] }}</span
                >
              </div>
            </div>
            <div
              class="tagged"
              @mouseover="hlOn"
              @focusin="hlOn"
              @mouseleave="hlOff"
              @focusout="hlOff"
            >
              <div class="sample">
                <p>
                  As one customer put it, <q>it felt like getting a new one back</q>. The
                  <cite>Workshop Guide 2026</cite> recommends a full check every 1,500
                  km<sup>*</sup>; our notes use the formula <var>km</var> ÷ 1,500 = services per
                  year. In the booking tool, press <kbd>Enter</kbd> to confirm and the screen shows
                  <samp>Booked</samp>. Developers can add the widget with
                  <code>&lt;BookingWidget /&gt;</code>.
                </p>
                <p>
                  <small
                    >* Or every 12 months, whichever comes first. Old price: <s>$95</s>, now $80.
                    Text added after review: <ins>parts listed separately</ins>; text removed:
                    <del>parts included</del>. Words in <b>bold</b> and <i>italic</i> without extra
                    meaning, and an <u>annotated</u> word.</small
                  >
                </p>
              </div>
              <div class="tag-list">
                <span v-for="t in usageTags[3]" :key="t" class="tagline"
                  ><code :data-tag="t" tabindex="0">&lt;{{ t }}&gt;</code> {{ tagDesc[t] }}</span
                >
              </div>
            </div>
            <div
              class="tagged"
              @mouseover="hlOn"
              @focusin="hlOn"
              @mouseleave="hlOff"
              @focusout="hlOff"
            >
              <div class="sample">
                <p>
                  <small
                    >Updated <time datetime="2026-11-26">26 November 2026</time> · 4 min read</small
                  >
                </p>
              </div>
              <div class="tag-list">
                <span v-for="t in usageTags[4]" :key="t" class="tagline"
                  ><code :data-tag="t" tabindex="0">&lt;{{ t }}&gt;</code> {{ tagDesc[t] }}</span
                >
              </div>
            </div>
            <div
              class="tagged"
              @mouseover="hlOn"
              @focusin="hlOn"
              @mouseleave="hlOff"
              @focusout="hlOff"
            >
              <div class="sample">
                <section aria-labelledby="u-included">
                  <h3 id="u-included">What is included</h3>
                  <p>
                    Every service follows the same checklist. We
                    <strong>never start extra work</strong> without asking, and <em>you</em> get a
                    short report with photos. Read the <a href="#el-usage">full checklist</a> or the
                    <abbr title="Frequently asked questions">FAQ</abbr>.
                  </p>
                  <ul>
                    <li>Inspection of every moving part</li>
                    <li>Cleaning and lubrication</li>
                    <li>
                      Adjustment and a final test
                      <ul>
                        <li>Brakes</li>
                        <li>Gears</li>
                      </ul>
                    </li>
                  </ul>
                </section>
              </div>
              <div class="tag-list">
                <span v-for="t in usageTags[5]" :key="t" class="tagline"
                  ><code :data-tag="t" tabindex="0">&lt;{{ t }}&gt;</code> {{ tagDesc[t] }}</span
                >
              </div>
            </div>
            <div
              class="tagged"
              @mouseover="hlOn"
              @focusin="hlOn"
              @mouseleave="hlOff"
              @focusout="hlOff"
            >
              <div class="sample">
                <h4>How it works</h4>
                <ol>
                  <li>Book a time online or by phone.</li>
                  <li>Drop it off; we confirm the price.</li>
                  <li>Pick it up the same day.</li>
                </ol>
              </div>
              <div class="tag-list">
                <span v-for="t in usageTags[6]" :key="t" class="tagline"
                  ><code :data-tag="t" tabindex="0">&lt;{{ t }}&gt;</code> {{ tagDesc[t] }}</span
                >
              </div>
            </div>
            <div
              class="tagged"
              @mouseover="hlOn"
              @focusin="hlOn"
              @mouseleave="hlOff"
              @focusout="hlOff"
            >
              <div class="sample">
                <figure>
                  <img
                    :src="photo"
                    alt="Grey mountains under a pale sun"
                    width="1200"
                    height="800"
                  />
                  <figcaption>A figure: the photo with its caption.</figcaption>
                </figure>
              </div>
              <div class="tag-list">
                <span v-for="t in usageTags[7]" :key="t" class="tagline"
                  ><code :data-tag="t" tabindex="0">&lt;{{ t }}&gt;</code> {{ tagDesc[t] }}</span
                >
              </div>
            </div>
            <div
              class="tagged"
              @mouseover="hlOn"
              @focusin="hlOn"
              @mouseleave="hlOff"
              @focusout="hlOff"
            >
              <div class="sample">
                <table>
                  <caption>
                    Prices include tax
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Service</th>
                      <th scope="col">Time</th>
                      <th scope="col">Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Express</td>
                      <td>45 min</td>
                      <td><del>$45</del> <ins>$35</ins></td>
                    </tr>
                    <tr>
                      <td>Full</td>
                      <td>2 h</td>
                      <td>$80</td>
                    </tr>
                    <tr>
                      <td>Custom</td>
                      <td>On request</td>
                      <td>Quote</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div class="tag-list">
                <span v-for="t in usageTags[8]" :key="t" class="tagline"
                  ><code :data-tag="t" tabindex="0">&lt;{{ t }}&gt;</code> {{ tagDesc[t] }}</span
                >
              </div>
            </div>
            <div
              class="tagged"
              @mouseover="hlOn"
              @focusin="hlOn"
              @mouseleave="hlOff"
              @focusout="hlOff"
            >
              <div class="sample">
                <blockquote cite="https://example.com/reviews">
                  <p>
                    Clear price, done the same day and everything explained.
                    <mark>Exactly what I needed.</mark>
                  </p>
                  <cite>Anna R., customer since 2024</cite>
                </blockquote>
              </div>
              <div class="tag-list">
                <span v-for="t in usageTags[9]" :key="t" class="tagline"
                  ><code :data-tag="t" tabindex="0">&lt;{{ t }}&gt;</code> {{ tagDesc[t] }}</span
                >
              </div>
            </div>
            <div
              class="tagged"
              @mouseover="hlOn"
              @focusin="hlOn"
              @mouseleave="hlOff"
              @focusout="hlOff"
            >
              <div class="sample">
                <details open>
                  <summary>How long does it take?</summary>
                  <p>
                    Most services are ready the same day. Press <kbd>Ctrl</kbd> + <kbd>F</kbd> to
                    search this page.
                  </p>
                </details>
                <details>
                  <summary>Can I wait while you work?</summary>
                  <p>Yes, the express service takes under an hour.</p>
                </details>
              </div>
              <div class="tag-list">
                <span v-for="t in usageTags[10]" :key="t" class="tagline"
                  ><code :data-tag="t" tabindex="0">&lt;{{ t }}&gt;</code> {{ tagDesc[t] }}</span
                >
              </div>
            </div>
            <div
              class="tagged"
              @mouseover="hlOn"
              @focusin="hlOn"
              @mouseleave="hlOff"
              @focusout="hlOff"
            >
              <div class="sample">
                <dl>
                  <dt>Time</dt>
                  <dd>2 hours</dd>
                  <dt>Price</dt>
                  <dd>from $35</dd>
                  <dt>Warranty</dt>
                  <dd>3 months</dd>
                </dl>
              </div>
              <div class="tag-list">
                <span v-for="t in usageTags[11]" :key="t" class="tagline"
                  ><code :data-tag="t" tabindex="0">&lt;{{ t }}&gt;</code> {{ tagDesc[t] }}</span
                >
              </div>
            </div>
            <div
              class="tagged"
              @mouseover="hlOn"
              @focusin="hlOn"
              @mouseleave="hlOff"
              @focusout="hlOff"
            >
              <div class="sample">
                <p>
                  Booked this week <meter value="0.7">70%</meter> · code <code>FIRST10</code> ·
                  output
                  <samp>OK</samp>
                </p>
              </div>
              <div class="tag-list">
                <span v-for="t in usageTags[12]" :key="t" class="tagline"
                  ><code :data-tag="t" tabindex="0">&lt;{{ t }}&gt;</code> {{ tagDesc[t] }}</span
                >
              </div>
            </div>
            <div
              class="tagged"
              @mouseover="hlOn"
              @focusin="hlOn"
              @mouseleave="hlOff"
              @focusout="hlOff"
            >
              <div class="sample">
                <hr />
              </div>
              <div class="tag-list">
                <span v-for="t in usageTags[13]" :key="t" class="tagline"
                  ><code :data-tag="t" tabindex="0">&lt;{{ t }}&gt;</code> {{ tagDesc[t] }}</span
                >
              </div>
            </div>
            <div
              class="tagged"
              @mouseover="hlOn"
              @focusin="hlOn"
              @mouseleave="hlOff"
              @focusout="hlOff"
            >
              <div class="sample">
                <form onsubmit="return false;" aria-label="Book a visit">
                  <fieldset>
                    <legend>Book a visit</legend>
                    <p>
                      <label for="u-name">Name</label
                      ><input id="u-name" autocomplete="name" placeholder="Your name" />
                    </p>
                    <p>
                      <label for="u-service">Service</label>
                      <select id="u-service">
                        <option>Express</option>
                        <option>Full</option>
                        <option>Custom</option>
                      </select>
                    </p>
                    <p>
                      <label for="u-note">Note</label
                      ><textarea id="u-note" placeholder="Anything we should know?"></textarea>
                    </p>
                    <p>
                      <label><input type="checkbox" checked /> Send me a reminder</label>
                    </p>
                  </fieldset>
                  <p><button type="submit">Book</button> <output>Estimated: $80</output></p>
                </form>
              </div>
              <div class="tag-list">
                <span v-for="t in usageTags[14]" :key="t" class="tagline"
                  ><code :data-tag="t" tabindex="0">&lt;{{ t }}&gt;</code> {{ tagDesc[t] }}</span
                >
              </div>
            </div>
            <div
              class="tagged"
              @mouseover="hlOn"
              @focusin="hlOn"
              @mouseleave="hlOff"
              @focusout="hlOff"
            >
              <div class="sample">
                <footer>
                  <address>
                    Example Workshop<br />1 Main Street<br /><a href="tel:+10000000000"
                      >+1 000 000 0000</a
                    >
                  </address>
                </footer>
              </div>
              <div class="tag-list">
                <span v-for="t in usageTags[15]" :key="t" class="tagline"
                  ><code :data-tag="t" tabindex="0">&lt;{{ t }}&gt;</code> {{ tagDesc[t] }}</span
                >
              </div>
            </div>
          </div>
        </section>
        <section v-for="g in elementGroups" :id="g.id" :key="g.id" class="sec">
          <h2 class="h">{{ g.title }}</h2>
          <p class="note">{{ g.note }}</p>
          <div
            v-for="(it, i) in g.items"
            :key="i"
            class="tagged"
            @mouseover="hlOn"
            @focusin="hlOn"
            @mouseleave="hlOff"
            @focusout="hlOff"
          >
            <pre v-if="it.code" class="sample -code"><code>{{ it.html }}</code></pre>
            <!-- eslint-disable-next-line vue/no-v-html -- static markup written in this file -->
            <div v-else class="sample" v-html="it.html" />
            <div class="tag-list">
              <span v-for="[t, d] in it.tags" :key="t" class="tagline"
                ><code :data-tag="t" tabindex="0">&lt;{{ t }}&gt;</code> {{ d }}</span
              >
              <UiCopyButton :value="it.html" label="HTML of this sample" />
            </div>
          </div>
        </section>

        <section id="el-index" class="sec">
          <h2 class="h">All tags <code class="id">TAGS-01</code></h2>
          <p class="note">
            Every HTML element on this page with what it is for. Copy the tag or its description;
            hover a tag under a sample to outline it there.
          </p>
          <label class="search">
            <span class="sr">Filter tags</span>
            <input v-model="tagQuery" type="search" placeholder="Filter: table, link, form…" />
          </label>
          <table class="table">
            <thead>
              <tr>
                <th scope="col">Tag</th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in tagRows" :key="r.tag">
                <td>
                  <span class="row">
                    <code>&lt;{{ r.tag }}&gt;</code>
                    <UiCopyButton :value="`<${r.tag}>`" :label="`tag ${r.tag}`" />
                  </span>
                </td>
                <td>
                  <span class="row">
                    {{ r.desc }}
                    <UiCopyButton
                      :value="`<${r.tag}> — ${r.desc}`"
                      :label="`description of ${r.tag}`"
                    />
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </section>
      </details>
      <details id="fold-tokens" class="fold">
        <summary class="fold-title">Theme tokens</summary>
        <section id="theme-tokens" class="sec">
          <h2 class="h">Theme tokens</h2>
          <p class="note">
            Base declarations, project assignments, and the current value on this page.
          </p>
          <label class="search">
            <span class="sr">Filter theme tokens</span>
            <input v-model="tokenQuery" type="search" placeholder="Filter tokens…" />
          </label>
          <div ref="baseTokenProbe" data-token-values="base" hidden />
          <div class="table-wrap">
            <table class="table tokens">
              <thead>
                <tr>
                  <th scope="col">Variable</th>
                  <th scope="col">Base UI</th>
                  <th v-if="themeSource" scope="col">{{ themeLabel || 'Project' }}</th>
                  <th scope="col">Current value</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in tokenRows" :key="row.name">
                  <th scope="row" class="token-name">
                    <div class="token-value">
                      <code>{{ row.name }}</code>
                      <UiCopyButton :value="row.name" :label="`Copy ${row.name}`" />
                    </div>
                  </th>
                  <td>
                    <div class="token-value">
                      <span
                        v-if="row.baseColor"
                        class="token-swatch"
                        :style="{ backgroundColor: row.baseColor }"
                        aria-hidden="true"
                      />
                      <code v-if="row.base">{{ row.base }}</code><span v-else>—</span>
                    </div>
                  </td>
                  <td v-if="themeSource">
                    <code v-if="row.project">{{ row.project }}</code><span v-else>Inherited</span>
                  </td>
                  <td>
                    <div class="token-value">
                      <span
                        v-if="row.liveColor"
                        class="token-swatch"
                        :style="{ backgroundColor: row.liveColor }"
                        aria-hidden="true"
                      />
                      <code v-if="row.live">{{ row.live }}</code><span v-else>—</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-if="!tokenRows.length" class="note" role="status">No matching tokens.</p>
        </section>
      </details>
      <details id="fold-controls" class="fold">
        <summary class="fold-title">Shared controls</summary>
        <section
          id="shared-controls"
          class="sec theme-preview"
          aria-label="Compare shared control themes"
        >
          <h2 class="h">Shared controls <code class="id">BTN-01 · FIELD-01 · SELECT-01</code></h2>
          <p class="note">
            Click a theme value to edit the preview. Clear it to restore the theme value.
          </p>
          <label class="theme-picker">
            <span>Preview theme</span>
            <select v-model="buttonTheme">
              <option value="project">{{ themeLabel || 'Current theme' }}</option>
              <option value="base">Base UI</option>
            </select>
          </label>
          <div
            class="stage theme-samples"
            :data-button-theme="buttonTheme"
            :style="buttonTheme === 'project' ? buttonOverrides : undefined"
          >
            <div v-for="size in btnSizes" :key="size.size" class="theme-controls">
              <strong>{{ size.label }}</strong>
              <UiButton :size="size.size === 'md' ? undefined : size.size">Continue</UiButton>
              <UiField
                :size="size.size === 'md' ? undefined : size.size"
                label="Name"
                placeholder="Anna Ruiz"
              />
              <UiSelect
                :size="size.size === 'md' ? undefined : size.size"
                label="City"
                :options="cities"
              />
            </div>
          </div>
          <div class="theme-probes" aria-hidden="true" inert>
            <div ref="buttonBase" data-button-theme="base"><UiButton>Continue</UiButton></div>
            <div ref="buttonProject" :style="buttonOverrides"><UiButton>Continue</UiButton></div>
          </div>
          <div class="table-wrap">
            <table class="table">
              <thead>
                <tr>
                  <th scope="col">Token</th>
                  <th scope="col">Base UI</th>
                  <th scope="col">{{ themeLabel || 'Current theme' }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, index) in buttonRows" :key="row.name">
                  <th scope="row">
                    <code>{{ row.name }}</code>
                  </th>
                  <td>{{ buttonValues.base[index] || '—' }}</td>
                  <td>
                    <template v-if="editingToken?.name === row.name">
                      <input
                        :ref="(element) => (tokenInput = element as HTMLInputElement | null)"
                        class="token-input"
                        type="text"
                        :value="tokenDraft"
                        :aria-label="`Edit ${row.name}`"
                        :aria-invalid="tokenDraftInvalid || undefined"
                        @input="changeButtonToken(row, ($event.target as HTMLInputElement).value)"
                        @keydown.enter.prevent="!tokenDraftInvalid && finishButtonToken()"
                        @keydown.esc.prevent="finishButtonToken(true)"
                        @blur="finishButtonToken()"
                      />
                      <small v-if="tokenDraftInvalid" class="token-error" role="status"
                        >Enter a valid CSS value.</small
                      >
                    </template>
                    <button
                      v-else
                      type="button"
                      class="token-edit"
                      :aria-label="`Edit ${row.name}`"
                      @click="editButtonToken(row, index)"
                    >
                      {{ buttonValues.project[index] || '—' }}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </details>
    </div>

    <!-- Components -->
    <div
      v-if="visitedTabs.has('components')"
      v-show="tab === 'components'"
      id="panel-components"
      role="tabpanel"
      aria-labelledby="tab-components"
    >
      <div class="row toolbar filters" role="group" aria-label="Show components">
        <button
          v-for="f in componentFilters"
          :key="f.id"
          type="button"
          class="chip"
          :aria-pressed="componentFilter === f.id"
          @click="componentFilter = f.id"
        >
          {{ f.name }}
        </button>
      </div>
      <section
        v-for="l in levels.filter((x) => showsLevel(x.id) && entries.some((e) => e.level === x.id))"
        :id="`lvl-${l.id}`"
        :key="l.id"
        class="sec"
      >
        <h2 class="h">{{ l.name }}</h2>
        <p class="note">{{ l.note }}</p>
        <article
          v-for="e in entries.filter((x) => x.level === l.id)"
          :id="e.id"
          :key="e.id"
          :class="['spec', (e.block || variantName(e, $slots)) && '-site']"
        >
          <header class="plate">
            <div class="plate-top">
              <code class="id">{{ e.id }}</code>
              <h3 class="h3">{{ e.name }}</h3>
              <UiTag variant="outline">{{ e.level }}</UiTag>
              <span class="copies" role="group" :aria-label="`Copy ${e.id}`">
                <UiCopyButton :value="e.id" :label="`ID ${e.id}`" text="ID" />
                <UiCopyButton
                  :value="`${e.id} · ${e.name}`"
                  :label="`name of ${e.id}`"
                  text="Name"
                />
                <UiCopyButton
                  :value="e.description"
                  :label="`description of ${e.id}`"
                  text="Desc"
                />
                <UiCopyButton :value="card(e)" :label="`card of ${e.id}`" text="All" />
              </span>
            </div>
            <p class="desc">{{ e.description }}</p>
            <div class="specs">
              <p v-if="e.classes" class="spec-line">
                <span class="spec-key">class</span>
                <code>{{ e.classes }}</code>
                <UiCopyButton :value="e.classes" :label="`classes of ${e.id}`" />
              </p>
              <p class="spec-line">
                <span class="spec-key">use</span>
                <code>{{ e.usage }}</code>
                <UiCopyButton :value="e.usage" :label="`usage of ${e.id}`" />
              </p>
              <p v-if="e.block" class="spec-line">
                <span class="spec-key">file</span>
                <code>{{ e.block.file }}</code>
                <UiCopyButton :value="e.block.file" :label="`file of ${e.id}`" />
              </p>
              <p v-if="e.block?.props.length" class="spec-line">
                <span class="spec-key">props</span>
                <code>{{
                  e.block.props.map((x) => (x.required ? x.name : `${x.name}?`)).join(', ')
                }}</code>
              </p>
            </div>
          </header>

          <div class="stage">
            <template v-if="e.block">
              <!-- The slot of a package component's name stands beside the original, see below -->
              <p v-if="catalog.some((x) => x.component === e.component)" class="note">
                Compare with the original:
                <a
                  :href="`?tab=components#${catalog.find((x) => x.component === e.component)!.id}`"
                  >{{ catalog.find((x) => x.component === e.component)!.name }}</a
                >
              </p>
              <SiteSlot v-else-if="$slots[e.component]" :name="e.component">
                <slot :name="e.component" />
              </SiteSlot>
              <div v-else-if="shownBlocks[e.component]" class="site-block">
                <SiteSlot :name="e.component">
                  <component :is="shownBlocks[e.component]" />
                </SiteSlot>
              </div>
              <p v-else-if="e.block.props.some((x) => x.required)" class="note">
                It needs
                {{
                  e.block.props
                    .filter((x) => x.required)
                    .map((x) => x.name)
                    .join(', ')
                }}. To show it here, pass a sample in the slot <code>#{{ e.component }}</code> of
                the site’s <code>/ui</code> page.
              </p>
              <UiButton v-else variant="outline" size="small" @click="showBlock(e.block)"
                >Show {{ e.component }}</UiButton
              >
            </template>
            <template v-else-if="e.id === 'ICON-01'">
              <ul class="icons">
                <li v-for="n in icons" :id="`icon-${n}`" :key="n" class="icon">
                  <span class="icon-box"><UiIcon :name="n" /></span>
                  <span class="icon-name" :title="n"
                    ><code>{{ n }}</code></span
                  >
                  <UiCopyButton :value="`<UiIcon name=&quot;${n}&quot; />`" :label="`icon ${n}`" />
                </li>
              </ul>
            </template>
            <template v-else-if="e.btn">
              <div class="specimen">
                <h4 class="label">Sizes</h4>
                <div class="cells -matrix">
                  <figure
                    v-for="z in btnSizes"
                    :key="z.size"
                    class="cell"
                    :title="z.note"
                    :data-html="`btn-${e.btn}-${z.size}`"
                  >
                    <UiButton
                      :variant="e.btn === 'default' ? undefined : e.btn"
                      :size="z.size === 'md' ? undefined : z.size"
                      >{{ z.label }}</UiButton
                    >
                    <figcaption class="row">
                      <code>{{ rendered[`btn-${e.btn}-${z.size}`]?.cls }}</code>
                      <span>{{ z.note.split(',')[0] }}</span>
                      <UiCopyButton
                        :value="rendered[`btn-${e.btn}-${z.size}`]?.cls ?? ''"
                        :label="`class of ${z.label} ${e.name}`"
                        text="Class"
                      />
                      <UiCopyButton
                        :value="rendered[`btn-${e.btn}-${z.size}`]?.html ?? ''"
                        :label="`HTML of ${z.label} ${e.name}`"
                        text="HTML"
                      />
                      <UiCopyButton
                        :value="btnTag(e.btn, z.size === 'md' ? '' : ` size=&quot;${z.size}&quot;`)"
                        :label="`Vue of ${z.label} ${e.name}`"
                        text="Vue"
                      />
                    </figcaption>
                  </figure>
                </div>
                <template v-if="e.btn !== 'link'">
                  <h4 class="label">Shapes</h4>
                  <div class="cells -matrix">
                    <figure
                      v-for="x in btnShapes"
                      :key="x.shape"
                      class="cell"
                      :data-html="`btn-${e.btn}-${x.shape}`"
                    >
                      <UiButton
                        :variant="e.btn === 'default' ? undefined : e.btn"
                        :shape="x.shape"
                        >{{ x.label }}</UiButton
                      >
                      <figcaption class="row">
                        <code>{{ rendered[`btn-${e.btn}-${x.shape}`]?.cls }}</code>
                        <UiCopyButton
                          :value="rendered[`btn-${e.btn}-${x.shape}`]?.html ?? ''"
                          :label="`HTML of ${x.label} ${e.name}`"
                          text="HTML"
                        />
                        <UiCopyButton
                          :value="btnTag(e.btn, ` shape=&quot;${x.shape}&quot;`)"
                          :label="`Vue of ${x.label} ${e.name}`"
                          text="Vue"
                        />
                      </figcaption>
                    </figure>
                  </div>
                </template>
                <template v-if="e.id === 'BTN-01'">
                  <h4 class="label">Element and appearance</h4>
                  <div class="cells -matrix">
                    <figure class="cell">
                      <UiButton href="#BTN-01">Link styled as a button</UiButton>
                      <figcaption class="row"><code>&lt;a class="btn"&gt;</code></figcaption>
                    </figure>
                    <figure class="cell">
                      <UiButton variant="link">Button styled as a link</UiButton>
                      <figcaption class="row">
                        <code>&lt;button class="btn -link"&gt;</code>
                      </figcaption>
                    </figure>
                  </div>
                </template>
                <h4 class="label">
                  States on light
                  <span class="hint"
                    >· hover for details, copy gives the selector or attribute</span
                  >
                </h4>
                <div class="cells -matrix">
                  <figure v-for="st in btnStates" :key="st.id" class="cell" :title="st.note">
                    <UiButton
                      :variant="e.btn === 'default' ? undefined : e.btn"
                      :class="st.cls"
                      :disabled="st.id === 'disabled'"
                      :loading="st.id === 'loading'"
                      >{{ st.label }}</UiButton
                    >
                    <figcaption class="row">
                      <code>{{ st.code || (e.btn === 'default' ? '.btn' : `.-${e.btn}`) }}</code>
                      <UiCopyButton
                        :value="stateCopy(e.btn, st)"
                        :label="`${st.label} ${e.name}`"
                      />
                    </figcaption>
                  </figure>
                </div>
                <h4 class="label">States on dark</h4>
                <div class="cells -matrix dark">
                  <figure v-for="st in btnStates" :key="st.id" class="cell" :title="st.note">
                    <UiButton
                      :variant="e.btn === 'default' ? undefined : e.btn"
                      on-dark
                      :class="st.cls"
                      :disabled="st.id === 'disabled'"
                      :loading="st.id === 'loading'"
                      >{{ st.label }}</UiButton
                    >
                    <figcaption class="row">
                      <code>{{ st.code || '.-on-dark' }}</code>
                      <UiCopyButton
                        :value="stateCopy(e.btn, st, true)"
                        :label="`${st.label} ${e.name} on dark`"
                      />
                    </figcaption>
                  </figure>
                </div>
              </div>
            </template>
            <template v-else-if="e.matrix">
              <div class="specimen">
                <template v-for="v in matrices[e.matrix]" :key="v.id">
                  <h4 class="label">
                    {{ v.name }} <code>{{ v.cls }}</code>
                    <span class="hint">· {{ v.note }}</span>
                  </h4>
                  <div class="cells -matrix" :class="{ '-wide': v.wide }">
                    <figure
                      v-for="c in v.cells"
                      :key="c.key"
                      class="cell"
                      :class="{ '-dark': c.dark }"
                      :title="c.note"
                      :data-html="c.key"
                    >
                      <component :is="v.comp" v-bind="bindCell(v, c)" :class="c.cls">
                        <template v-if="c.text">{{ c.text }}</template>
                        <template v-if="v.tile" #icon="{ option }">
                          <UiIcon :name="(option as { icon: 'info' }).icon" />
                        </template>
                      </component>
                      <figcaption>
                        <strong class="cell-name">{{ c.label }}</strong>
                        <code>{{ rendered[c.key]?.cls }}</code>
                        <span class="row">
                          <UiCopyButton
                            :value="rendered[c.key]?.cls ?? ''"
                            :label="`class of ${v.name} ${c.label}`"
                            text="Class"
                          />
                          <UiCopyButton
                            :value="rendered[c.key]?.html ?? ''"
                            :label="`HTML of ${v.name} ${c.label}`"
                            text="HTML"
                          />
                          <UiCopyButton
                            :value="c.vue"
                            :label="`Vue of ${v.name} ${c.label}`"
                            text="Vue"
                          />
                        </span>
                      </figcaption>
                    </figure>
                  </div>
                </template>
                <template v-if="e.id === 'CHIPS-01'">
                  <h4 class="label">Several at once <code>multiple</code></h4>
                  <UiChips
                    v-model="demo.extras"
                    legend="Extras"
                    :options="['Delivery', 'Assembly', 'Warranty', 'Insurance']"
                    multiple
                  />
                </template>
              </div>
            </template>
            <template v-else-if="e.id === 'BTN-11'">
              <div class="specimen">
                <template v-for="dark in [false, true]" :key="String(dark)">
                  <h4 class="label">{{ dark ? 'On dark' : 'On light' }}</h4>
                  <div class="shapes" :class="{ dark }">
                    <template v-for="x in btnShapes" :key="x.shape">
                      <div class="cells" :data-shape="x.shape">
                        <UiButton
                          v-for="v in btnColours"
                          :key="v"
                          :variant="v === 'default' ? undefined : v"
                          :shape="x.shape"
                          :on-dark="dark"
                          >{{ v }}</UiButton
                        >
                      </div>
                    </template>
                  </div>
                </template>
                <h4 class="label">One shape for the whole site</h4>
                <p class="row">
                  <code>:root { --ui-button-radius: var(--radius-md); }</code>
                  <UiCopyButton
                    value=":root { --ui-button-radius: var(--radius-md); }"
                    label="shape of all buttons"
                  />
                </p>
              </div>
            </template>
            <template v-else-if="e.id === 'BTN-12'">
              <div class="specimen">
                <h4 class="label">One button</h4>
                <div class="cells">
                  <UiButton variant="tinted">Book a visit</UiButton>
                  <UiButton variant="tinted" shape="pill">As a pill</UiButton>
                  <UiButton variant="tinted" size="small">Small</UiButton>
                  <UiButton variant="tinted" loading>Loading</UiButton>
                </div>
                <h4 class="label">All buttons of a section <code>class="buttons-tinted"</code></h4>
                <div class="cells buttons-tinted">
                  <UiButton>Default</UiButton>
                  <UiButton variant="primary">Primary</UiButton>
                  <UiButton variant="outline">Outline keeps its look</UiButton>
                </div>
                <h4 class="label">
                  CSS of the site
                  <UiCopyButton :value="tintedCss" label="CSS of the sample variant" text="Copy" />
                </h4>
                <pre class="sample -code"><code>{{ tintedCss }}</code></pre>
              </div>
            </template>
            <template v-else-if="e.id === 'SEARCH-01'">
              <div class="specimen -tall">
                <h4 class="label">
                  Field <span class="hint">· try “castano”, “pools” or “food”</span>
                </h4>
                <UiSearch :entries="samplePages" label="Search the club" />
                <h4 class="label">In a header <code>collapsed</code></h4>
                <div class="sample-header">
                  <b>Club</b><span>About</span><span>Prices</span>
                  <UiSearch collapsed :entries="samplePages" label="Search the club" />
                </div>
              </div>
            </template>
            <template v-else-if="e.id === 'LANG-01'">
              <div class="specimen -tall">
                <h4 class="label">Short <code>view="short"</code>, in place <code>inline</code></h4>
                <div class="cells">
                  <UiLangPicker :languages="sampleLanguages" current="es" />
                  <UiLangPicker :languages="sampleLanguages" current="es" inline />
                </div>
                <h4 class="label">
                  Full <code>view="full"</code>, with flags <code>:flag="flag"</code>, many
                  languages
                </h4>
                <div class="cells">
                  <UiLangPicker :languages="sampleLanguages" current="es" view="full" />
                  <UiLangPicker
                    :languages="sampleLanguages"
                    current="uk"
                    view="full"
                    :flag="flag"
                    full-name
                  />
                  <UiLangPicker
                    :languages="manyLanguages"
                    current="en"
                    view="full"
                    :flag="flag"
                    full-name
                  />
                </div>
                <h4 class="label">Full in place, for a menu on a phone <code>inline</code></h4>
                <div class="narrow">
                  <UiLangPicker
                    :languages="sampleLanguages"
                    current="es"
                    view="full"
                    inline
                    :flag="flag"
                  />
                </div>
              </div>
            </template>
            <template v-else-if="e.id === 'TIP-01'">
              <div class="specimen">
                <h4 class="label">Icon buttons <code>aria-label</code></h4>
                <div class="cells">
                  <UiButton square variant="outline" aria-label="Copy the address"
                    ><UiIcon name="copy"
                  /></UiButton>
                  <UiButton square variant="outline" aria-label="Search the site"
                    ><UiIcon name="search"
                  /></UiButton>
                </div>
                <h4 class="label">A text of its own <code>data-tip</code></h4>
                <div class="cells">
                  <UiButton
                    variant="secondary"
                    data-tip="Free until 24 hours before the visit, then half of the price"
                    >Cancel a visit</UiButton
                  >
                  <UiCopyButton
                    value='<button type="button" data-tip="…">…</button>'
                    label="data-tip"
                  />
                </div>
              </div>
              <UiTips v-if="ownTips" />
            </template>
            <template v-else-if="e.id === 'CURSOR-01'">
              <div class="specimen">
                <h4 class="label">Point at a picture with a mouse</h4>
                <div class="cells">
                  <figure v-for="x in cursorSamples" :key="x.code">
                    <a class="thumb" href="#CURSOR-01" :aria-label="x.name" v-bind="x.attrs"
                      ><UiImg :src="photo" alt="" :width="240" :height="160"
                    /></a>
                    <figcaption>
                      <code>{{ x.code }}</code>
                    </figcaption>
                  </figure>
                </div>
              </div>
              <UiCursor v-if="ownCursor" />
            </template>
            <template v-else-if="e.id === 'PAGENAV-01'">
              <!-- in the card it stands still; on a page it sticks -->
              <UiPageNav :items="sampleSections" style="position: static; width: 100%" />
            </template>
            <template v-else-if="e.id === 'SLIDER-01'">
              <div class="specimen">
                <h4 class="label">Several in a row <code>per-view="3"</code></h4>
                <UiSlider v-slot="{ item }" :items="[1, 2, 3, 4, 5]" label="Offers">
                  <div class="slide-sample">Offer {{ item }}</div>
                </UiSlider>
                <h4 class="label">
                  One at a time, by itself <code>per-view="1" seconds="5"</code>
                </h4>
                <UiSlider
                  v-slot="{ item }"
                  :items="road"
                  label="How we work"
                  :per-view="1"
                  :seconds="5"
                >
                  <div class="slide-sample">
                    <p>
                      <b>{{ item.title }}</b><br />{{ item.text }}
                    </p>
                  </div>
                </UiSlider>
              </div>
            </template>
            <template v-else-if="e.id === 'BTN-06'">
              <div class="specimen">
                <h4 class="label">Icon before and after</h4>
                <div class="cells">
                  <UiButton><UiIcon name="plus" />Add item</UiButton>
                  <UiButton variant="outline">Next step<UiIcon name="arrow-right" /></UiButton>
                  <UiButton variant="link">Read more<UiIcon name="chevron-right" /></UiButton>
                </div>
                <h4 class="label">Square, icon only (always with aria-label)</h4>
                <div class="cells">
                  <UiButton square size="small" aria-label="Close"
                    ><UiIcon name="close"
                  /></UiButton>
                  <UiButton square variant="outline" aria-label="Search"
                    ><UiIcon name="search"
                  /></UiButton>
                  <UiButton square size="big" variant="secondary" aria-label="Add"
                    ><UiIcon name="plus"
                  /></UiButton>
                </div>
                <h4 class="label">Full width</h4>
                <div class="narrow"><UiButton block>Send request</UiButton></div>
                <h4 class="label">On dark</h4>
                <div class="cells dark">
                  <UiButton on-dark><UiIcon name="plus" />Add item</UiButton>
                  <UiButton square variant="outline" on-dark aria-label="Search"
                    ><UiIcon name="search"
                  /></UiButton>
                  <UiButton variant="link" on-dark
                    >Read more<UiIcon name="chevron-right"
                  /></UiButton>
                </div>
              </div>
            </template>
            <template v-else-if="e.id === 'COPY-01'">
              <span class="row"
                >hello@example.com <UiCopyButton value="hello@example.com" label="email"
              /></span>
              <UiCopyButton value="npm i @ai.all/ui" label="install command" text="Copy install" />
            </template>
            <template v-else-if="e.id === 'CHECK-01'">
              <UiCheckbox v-model="demo.agree" label="I agree to the terms" />
              <UiCheckbox :model-value="false" label="Unchecked" />
              <UiCheckbox :model-value="true" label="Disabled" disabled />
            </template>
            <template v-else-if="e.id === 'SWITCH-01'">
              <UiSwitch v-model="demo.notify" label="Email notifications" />
              <UiSwitch :model-value="true" label="Disabled on" disabled />
            </template>
            <template v-else-if="e.id === 'IMG-01'">
              <UiImg
                class="img"
                :src="photo"
                alt="Grey mountains under a pale sun"
                :width="1200"
                :height="800"
              />
            </template>
            <template v-else-if="e.id === 'MEDIA-01'">
              <UiMedia
                class="media"
                :src="photo"
                alt="Grey mountains under a pale sun"
                ratio="16 / 9"
              />
              <UiMedia class="media" alt="Photo coming soon" ratio="4 / 3" />
              <UiMedia class="media" :src="photo" alt="Rounded photo" ratio="1 / 1" round />
              <UiMedia
                class="media"
                :src="photo"
                alt="Photo with a caption"
                ratio="4 / 3"
                caption="A caption stays under the frame, whole, however long it is"
              />
            </template>
            <template v-else-if="e.id === 'EDGEMARK-01'">
              <fieldset class="choices">
                <legend>Payment method</legend>
                <label
                  v-for="p in payments"
                  :key="p.id"
                  class="choice"
                  :class="{ '-selected': demo.payment === p.id }"
                >
                  <UiEdgeMark v-if="demo.payment === p.id" />
                  <input v-model="demo.payment" type="radio" name="edge-payment" :value="p.id" />
                  <strong>{{ p.name }}</strong>
                  <span class="muted">{{ p.text }}</span>
                </label>
              </fieldset>
            </template>
            <template v-else-if="e.id === 'FIELD-01'">
              <div class="form">
                <UiField
                  v-for="f in fieldDemos"
                  :key="f.label"
                  v-model="demo.fields[f.label]"
                  :kind="f.kind"
                  :label="f.label"
                  :autocomplete="f.autocomplete"
                  :placeholder="f.placeholder"
                  :hint="f.hint"
                  :required="f.required"
                  :error="f.error"
                />
              </div>
              <div class="wide">
                <h4 class="label">
                  Placeholders
                  <span class="hint">· an example of the format, never the label</span>
                </h4>
                <div class="table-wrap">
                  <table class="table">
                    <thead>
                      <tr>
                        <th scope="col">Field</th>
                        <th scope="col">Placeholder</th>
                        <th scope="col">Why</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="f in fieldDemos" :key="f.label">
                        <td>
                          {{ f.label }} <code>{{ f.kind }}</code>
                        </td>
                        <td>
                          <span class="row"
                            ><code>{{ f.placeholder }}</code
                            ><UiCopyButton
                              :value="f.placeholder"
                              :label="`placeholder of ${f.label}`"
                          /></span>
                        </td>
                        <td class="muted">{{ f.why }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p class="note">
                  The label stays visible above the field; the placeholder disappears as soon as the
                  user types, so it only shows an example. Placeholder colour is
                  <code>--control-placeholder</code> (4.5:1 or more on the field). Errors appear
                  after the field is left, under it, and are read out by screen readers.
                </p>
              </div>
            </template>
            <template v-else-if="e.id === 'SELECT-01'">
              <div class="form">
                <UiSelect
                  v-model="demo.plan"
                  label="Plan"
                  placeholder="Choose a plan"
                  :options="plans"
                  required
                />
                <UiSelect
                  v-model="demo.city"
                  label="City"
                  placeholder="Choose the nearest city"
                  :options="cities"
                />
              </div>
              <p class="note">
                Native select with a round chevron badge on the right; the first option is the
                placeholder, disabled, in the placeholder colour until a value is chosen. Leave it
                empty and move on to see the required error.
              </p>
            </template>
            <template v-else-if="e.id === 'FAQ-01'">
              <div class="specimen">
                <template v-for="v in faqVariants" :key="v.id">
                  <h4 class="label">
                    {{ v.name }} <code>{{ v.id === 'card' ? 'default' : `.-${v.id}` }}</code>
                    <UiCopyButton :value="v.usage" :label="`${v.name} accordion`" />
                    <span class="hint">· {{ v.note }}</span>
                  </h4>
                  <div :data-html="`faq-${v.id}`">
                    <UiAccordion :items="faqItems" :variant="v.id" :open="0" />
                  </div>
                  <p class="spec-line">
                    <span class="spec-key">html</span>
                    <code>{{ rendered[`faq-${v.id}`]?.cls }}</code>
                    <UiCopyButton
                      :value="rendered[`faq-${v.id}`]?.cls ?? ''"
                      :label="`class of ${v.name} accordion`"
                      text="Class"
                    />
                    <UiCopyButton
                      :value="rendered[`faq-${v.id}`]?.html ?? ''"
                      :label="`HTML of ${v.name} accordion`"
                      text="HTML"
                    />
                  </p>
                </template>
              </div>
            </template>
            <template v-else-if="e.id === 'ALERT-01'">
              <div class="stack">
                <UiAlert title="Info">Prices update every Monday.</UiAlert>
                <UiAlert tone="success" title="Saved">Your changes are saved.</UiAlert>
                <UiAlert tone="warning" title="Check">Two fields need attention.</UiAlert>
                <UiAlert tone="danger" title="Error"
                  >The form could not be sent. Try again.</UiAlert
                >
              </div>
            </template>
            <template v-else-if="e.id === 'SPECS-01'">
              <UiSpecs
                :items="[
                  { value: '100 m²', label: 'Area' },
                  { value: '3', label: 'Rooms' },
                  { value: '2', label: 'Bathrooms' },
                  { value: '8 wk', label: 'Lead time' },
                ]"
              />
            </template>
            <template v-else-if="e.id === 'PRICEBOX-01'">
              <div class="narrow">
                <UiPriceBox
                  base-label="Base price"
                  :base="49900"
                  extras-label="Extras"
                  :extras="3200"
                  total-label="Estimated total"
                  :total="53100"
                  note="Tax included"
                  locale="en-US"
                  currency="USD"
                />
              </div>
              <div v-for="on in [true, false]" :key="String(on)" class="narrow">
                <UiPriceBox
                  :selected="on"
                  base-label="Base price"
                  :base="on ? 49900 : 39900"
                  extras-label="Extras"
                  :extras="on ? 3200 : 0"
                  :total-label="on ? 'Chosen plan' : 'Other plan'"
                  :total="on ? 53100 : 39900"
                  locale="en-US"
                  currency="USD"
                />
              </div>
            </template>
            <template v-else-if="e.id === 'STEPPER-01'">
              <UiStepper :steps="steps" :current="2" label="Checkout steps" />
            </template>
            <template v-else-if="e.id === 'TIMELINE-01'">
              <UiTimeline :items="road" />
            </template>
            <template v-else-if="e.id === 'GRID-01'">
              <UiCardGrid :columns="3" class="wide">
                <div v-for="n in 3" :key="n" class="card">
                  <UiMedia alt="Card photo placeholder" ratio="16 / 10" />
                  <h3 class="h3">Card {{ n }}</h3>
                  <p class="muted">Short text that explains the card.</p>
                </div>
              </UiCardGrid>
            </template>
            <template v-else-if="e.id === 'MODAL-01'">
              <p class="note wide">
                While a modal is open the page behind is dimmed and blurred
                (<code>--backdrop-blur</code>), does not scroll, and focus stays inside. Escape, the
                close button and a click outside close it; focus returns to the button that opened
                it.
              </p>
              <div class="modals">
                <article v-for="m in modalTypes" :key="m.id" class="modal-card">
                  <p class="row">
                    <strong>{{ m.name }}</strong>
                    <code>{{ m.cls }}</code>
                  </p>
                  <p class="muted">{{ m.note }}</p>
                  <p class="row">
                    <UiButton size="small" variant="outline" @click="openModal = m.id"
                      >Open</UiButton
                    >
                    <UiCopyButton :value="m.cls" :label="`class of ${m.name}`" text="Class" />
                    <UiCopyButton :value="m.vue" :label="`Vue of ${m.name}`" text="Vue" />
                  </p>
                </article>
              </div>
              <LazyUiModal
                v-if="openModal"
                :open="!!openModal"
                v-bind="currentModal?.props"
                :title="currentModal?.title ?? ''"
                @close="openModal = ''"
              >
                <template v-if="openModal === 'dialog'">
                  <UiField
                    v-model="demo.email"
                    kind="email"
                    label="Email"
                    autocomplete="email"
                    placeholder="name@example.com"
                  />
                </template>
                <template v-else-if="openModal === 'confirm'">
                  <p>The item and its photos are removed. This cannot be undone.</p>
                </template>
                <template v-else-if="openModal === 'read'">
                  <p>
                    Long text reads in a narrow column with a comfortable line height. The page
                    behind stays blurred and does not scroll while the dialog is open.
                  </p>
                  <p>
                    Use it for terms, privacy notes and long descriptions that do not need their own
                    page.
                  </p>
                </template>
                <template v-else-if="openModal === 'wide'">
                  <div class="twocol">
                    <UiField
                      v-model="demo.fields['m-name']"
                      label="Name"
                      autocomplete="name"
                      placeholder="e.g. Anna Ruiz"
                    />
                    <UiField
                      v-model="demo.fields['m-phone']"
                      kind="tel"
                      label="Phone"
                      autocomplete="tel"
                      placeholder="+34 600 000 000"
                    />
                    <UiSelect
                      v-model="demo.plan"
                      label="Plan"
                      placeholder="Choose a plan"
                      :options="plans"
                    />
                    <UiField
                      v-model="demo.fields['m-date']"
                      label="Preferred day"
                      placeholder="e.g. Friday morning"
                    />
                  </div>
                </template>
                <template v-else-if="openModal === 'side'">
                  <UiChips
                    v-model="demo.extras"
                    legend="Extras"
                    :options="['Delivery', 'Assembly', 'Warranty']"
                    multiple
                  />
                  <UiChips
                    v-model="demo.plan"
                    legend="Plan"
                    :options="['basic', 'pro', 'team']"
                    variant="segment"
                  />
                </template>
                <template v-else-if="openModal === 'bottom'">
                  <UiButton block variant="secondary">Copy link</UiButton>
                  <UiButton block variant="secondary">Send by email</UiButton>
                </template>
                <template v-else-if="openModal === 'image'">
                  <p>Seasonal offer: a full service with a free check of the brakes.</p>
                </template>
                <template #foot>
                  <template v-if="openModal === 'confirm'">
                    <UiButton variant="ghost" @click="openModal = ''">Cancel</UiButton>
                    <UiButton @click="openModal = ''">Delete</UiButton>
                  </template>
                  <template v-else-if="openModal === 'side'">
                    <UiButton block @click="openModal = ''">Show 24 results</UiButton>
                  </template>
                  <template v-else-if="openModal !== 'bottom' && openModal !== 'read'">
                    <UiButton variant="ghost" @click="openModal = ''">Cancel</UiButton>
                    <UiButton @click="openModal = ''">{{
                      openModal === 'image' ? 'Book now' : 'Send'
                    }}</UiButton>
                  </template>
                </template>
              </LazyUiModal>
            </template>
            <template v-else-if="e.id === 'LIGHTBOX-01'">
              <button type="button" class="thumb" @click="demo.lightbox = true">
                <UiImg :src="photo" alt="Open the photo full screen" :width="240" :height="160" />
              </button>
              <LazyUiLightbox
                v-if="demo.lightbox"
                :open="demo.lightbox"
                :src="photo"
                alt="Grey mountains under a pale sun"
                @close="demo.lightbox = false"
              />
            </template>
            <template v-else-if="e.id === 'CONSENT-01'">
              <p class="note wide">
                Shown until the visitor chooses. It does not block the page or take focus. The
                component stores the choice and reports it; the site loads its scripts from that
                report. This demo keeps its choice under its own key.
              </p>
              <p class="row">
                <UiButton size="small" variant="outline" @click="askConsent">Ask</UiButton>
                <UiButton
                  v-if="demo.consentChoice"
                  size="small"
                  variant="outline"
                  @click="demo.consentOpen = true"
                  >Cookie settings</UiButton
                >
                <code v-if="demo.consentChoice">{{ demo.consentChoice }}</code>
              </p>
              <UiConsent
                v-if="demo.consent"
                v-model:open="demo.consentOpen"
                title="Cookies on this site"
                storage-key="ui-consent-demo"
                necessary-text="Session, cart and this choice."
                :categories="[
                  { id: 'analytics', label: 'Analytics', text: 'Which pages are read.' },
                  { id: 'marketing', label: 'Marketing', text: 'Ads on other sites.' },
                ]"
                @consent="demo.consentChoice = JSON.stringify($event)"
              >
                Optional cookies are used only if you allow them.
              </UiConsent>
            </template>
            <div v-if="variantName(e, $slots)" class="site-variant">
              <p class="label">Site version</p>
              <SiteSlot :name="e.id">
                <slot :name="variantName(e, $slots)" />
              </SiteSlot>
            </div>
          </div>
        </article>
      </section>

      <!-- The site's own sections, after the package components -->
      <section
        v-for="x in showsLevel('site') ? siteSections : []"
        :id="`site-${x.id}`"
        :key="x.id"
        class="sec"
      >
        <h2 class="h">{{ x.name }}</h2>
        <SiteSlot :name="x.id">
          <slot :name="x.id" />
        </SiteSlot>
      </section>

      <!-- Catalog -->
      <section id="catalog" class="sec">
        <h2 class="h">Full list</h2>
        <p class="note">
          One row per pattern ID, the site’s own blocks at the end. Copy a single cell, a whole row,
          or the full table as Markdown for a task or a pull request.
        </p>
        <div class="row toolbar">
          <label class="search">
            <span class="sr">Filter components</span>
            <input
              v-model="catalogQuery"
              type="search"
              placeholder="Filter: button, form, molecule…"
            />
          </label>
          <UiCopyButton :value="catalogMarkdown" label="catalog as Markdown" text="Copy table" />
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th scope="col">ID</th>
                <th scope="col">Name</th>
                <th scope="col">Level</th>
                <th scope="col">Component</th>
                <th scope="col">Classes</th>
                <th scope="col">Description</th>
                <th scope="col"><span class="sr">Copy row</span></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="e in catalogRows" :key="e.id">
                <td>
                  <span class="row"
                    ><a :href="`?tab=components#${e.id}`"
                      ><code>{{ e.id }}</code></a
                    ><UiCopyButton :value="e.id" :label="`ID ${e.id}`"
                  /></span>
                </td>
                <td>
                  {{ e.name }}
                </td>
                <td>{{ e.level }}</td>
                <td>
                  <code>{{ e.component }}</code>
                </td>
                <td>
                  <span v-if="e.classes" class="row"
                    ><code>{{ e.classes }}</code
                    ><UiCopyButton :value="e.classes" :label="`classes of ${e.id}`"
                  /></span>
                </td>
                <td>
                  {{ e.description }}
                </td>
                <td><UiCopyButton :value="card(e)" :label="`card of ${e.id}`" text="Row" /></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>

    <!-- Pages of the site: sections with `tab: true` -->
    <template v-for="x in siteTabs" :key="x.id">
      <div
        v-if="visitedTabs.has(x.id)"
        v-show="tab === x.id"
        :id="`panel-${x.id}`"
        role="tabpanel"
        :aria-labelledby="`tab-${x.id}`"
      >
        <SiteSlot :name="x.id">
          <slot :name="x.id" />
        </SiteSlot>
      </div>
    </template>

    <!-- Dev tools -->
    <div
      v-if="visitedTabs.has('tools')"
      v-show="tab === 'tools'"
      id="panel-tools"
      role="tabpanel"
      aria-labelledby="tab-tools"
    >
      <section v-if="galleryLink" id="t-gallery" class="sec">
        <h2 class="h">Source gallery</h2>
        <p class="note">Browse and manage the project’s source images.</p>
        <UiButton href="/ui/ds" variant="outline">Open source gallery</UiButton>
      </section>

      <section id="t-about" class="sec">
        <h2 class="h">Developer tools <code class="id">DEVTOOLS-01</code></h2>
        <p class="note">
          Overlays for checking a page while building it. They come from
          <code>&lt;UiDevTools /&gt;</code>, placed once in <code>app.vue</code> or the default
          layout, so they work on every page of the site, not only here. Each tool has a switch
          below and a shortcut; the choice is remembered.
        </p>
        <p v-if="!gridOn" class="note">
          The tools are off in this environment: <code>uiDevTools</code> is
          <code>{{ gridMode }}</code>. Set it to <code>always</code> to use them here.
        </p>
      </section>

      <section v-for="t in devTools" :id="`t-${t.id}`" :key="t.id" class="sec">
        <h2 class="h">
          {{ t.name }} <kbd>Alt</kbd>+<kbd>{{ t.key }}</kbd>
        </h2>
        <p class="note">{{ t.note }}</p>
        <div v-if="gridOn" class="tool">
          <div v-if="t.id === 'grid'" class="gridrow">
            <!-- the same red Grid button as in the Layout row, shared state -->
            <button
              type="button"
              class="gridbtn"
              :aria-pressed="gridColsShared > 0"
              title="Layout grid (Alt+G)"
              @click="cycleGrid"
            >
              Grid{{ gridColsShared ? ` ${gridColsShared}` : '' }}
            </button>
            <UiSwitch v-model="gridButton" label="Show the red button" />
            <label class="setting">
              <span>Columns</span>
              <select v-model="gridColsLabel" aria-label="Layout grid columns">
                <option>Off</option>
                <option>12</option>
                <option>16</option>
                <option>24</option>
              </select>
            </label>
          </div>
          <UiSwitch v-else v-model="toolState[t.id]!.value" :label="t.switch" />
        </div>
        <ul class="checks">
          <li v-for="c in t.checks" :key="c">{{ c }}</li>
        </ul>
      </section>

      <section id="t-settings" class="sec">
        <h2 class="h">Site setting</h2>
        <p class="note">
          In <code>nuxt.config.ts</code>:
          <code>runtimeConfig: { public: { uiDevTools: 'dev' } }</code>. <code>dev</code> (default)
          shows the tools in development only, <code>always</code> on every page in every
          environment (a review on staging), <code>off</code> removes them. Without a rebuild:
          <code>NUXT_PUBLIC_UI_DEV_TOOLS=always|dev|off</code>.
        </p>
        <table class="table">
          <thead>
            <tr>
              <th scope="col">Shortcut</th>
              <th scope="col">Does</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="t in devTools.filter((x) => x.key)" :key="t.id">
              <td>
                <kbd>Alt</kbd> + <kbd>{{ t.key }}</kbd>
              </td>
              <td>{{ t.name }}</td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  </main>
</template>

<style scoped>
.bb {
  max-width: calc(var(--page-max) + var(--page-gutter) * 2);
  margin: 0 auto;
  padding: var(--ui-page-top, var(--space-8)) var(--page-gutter) var(--space-16);
  & .intro {
    padding-bottom: var(--space-3);
  }
  & .jump {
    position: sticky;
    top: 0;
    z-index: 2;
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-4);
    padding-block: var(--space-2);
    background: var(--color-paper);
    font-size: var(--text-sm);
  }
  & #panel-foundations :is(.sec, .group, .fold) {
    scroll-margin-block-start: 3.5rem; /* below the sticky links */
  }
}
@media (max-width: 480px) {
  .bb #panel-foundations :is(.sec, .group, .fold) {
    scroll-margin-block-start: 5.5rem; /* the links take two lines */
  }
}
.bb .fold {
  margin-block: var(--space-6);
}
.bb .fold-title {
  cursor: pointer;
  font-family: var(--font-serif, inherit);
  font-size: var(--text-xl);
  padding-block: var(--space-2);
}
.bb .block-error {
  padding: var(--space-4);
  border: 1px dashed var(--color-line-strong);
  border-radius: var(--radius-md, 0.5rem);
  background: var(--color-surface);
}
.bb .results .found {
  margin: 0;
  padding: var(--space-1) var(--space-2);
  color: var(--color-ink-500);
  font-size: var(--text-sm);
}
.bb .shapes {
  display: grid;
  gap: var(--space-4);
}
.bb .specimen > .sample.-code {
  max-width: none;
}
.bb .specimen.-tall {
  align-content: start;
  min-height: 26rem; /* room for what opens below */
}
.bb .sample-header {
  position: relative; /* the row the search field covers */
  display: flex;
  align-items: center;
  gap: var(--space-6);
  min-height: 4rem;
  border-block: 1px solid var(--color-line);
  & > .site-search {
    margin-inline-start: auto;
  }
}
.bb .slide-sample {
  display: grid;
  min-height: 9rem;
  place-items: center;
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-accent-soft);
  text-align: center;
}
.bb .site-block {
  contain: layout; /* a fixed or sticky part of the block stays inside its card */
  width: 100%;
  overflow: auto;
}
.bb .spec.-site {
  border-color: var(--color-brand);
}
.bb .row.filters {
  justify-content: flex-start;
  flex-wrap: wrap;
  gap: var(--space-2);
}
.bb .filters .chip {
  inline-size: auto;
  padding: var(--space-1) var(--space-3);
  border: 1px solid var(--color-line-strong);
  border-radius: var(--radius-pill);
  background: var(--color-surface);
  color: var(--color-ink-700);
  font: inherit;
  cursor: pointer;
  &[aria-pressed='true'] {
    border-color: var(--color-brand);
    background: var(--color-brand);
    color: var(--color-brand-contrast);
  }
}
.bb .controls {
  --icon-size: 1.25rem;
  z-index: 21;
  display: flex;
  align-items: center;
  gap: var(--space-1);
  max-width: 100%;
}
.bb .control {
  display: grid;
  --icon-size: 1.25rem;
  flex: none;
  width: 2.25rem;
  height: 2.25rem;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--color-ink);
  cursor: pointer;
  &:hover {
    background: var(--color-accent-soft);
  }
  & svg {
    display: block;
    width: var(--icon-size);
    height: var(--icon-size);
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
  }
}
.bb .finder {
  display: flex;
  min-width: 0;
  align-items: center;
}
.bb .quick {
  width: 0;
  min-width: 0;
  min-height: 0;
  height: 0;
  padding: 0;
  border: 0;
  visibility: hidden;
  transition:
    width 180ms ease,
    padding 180ms ease;
}
.bb .finder.-expanded .quick {
  height: var(--controls-height);
  box-sizing: border-box;
  width: min(13rem, 43vw);
  padding: 0 var(--space-2);
  border: 1px solid var(--color-line-strong);
  border-radius: var(--radius-pill);
  background: var(--color-surface);
  color: var(--color-ink);
  visibility: visible;
}
.bb .results {
  position: absolute;
  inset: 100% 0 auto;
  max-height: 45vh;
  overflow: auto;
  padding: var(--space-2);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-ink);
  box-shadow: var(--shadow-card);
  & button {
    display: block;
    width: 100%;
    padding: var(--space-2);
    border: 0;
    background: transparent;
    color: inherit;
    text-align: start;
    cursor: pointer;
  }
  & button:hover {
    background: var(--color-accent-soft);
  }
}
@media (prefers-reduced-motion: reduce) {
  .bb .quick {
    transition: none;
  }
}
.bb {
  &.-detail-view :deep(.copy-button),
  &.-detail-info :deep(.copy-button),
  &.-detail-view .codes {
    display: none;
  }
  & > :is(#panel-foundations, #panel-components, #panel-tools) {
    --brandbook-step: 0.25rem;
    --space-1: var(--brandbook-step);
    --space-2: calc(2 * var(--brandbook-step));
    --space-3: calc(3 * var(--brandbook-step));
    --space-4: calc(4 * var(--brandbook-step));
    --space-6: calc(6 * var(--brandbook-step));
    --space-8: calc(8 * var(--brandbook-step));
    --space-12: calc(12 * var(--brandbook-step));
    --space-16: calc(16 * var(--brandbook-step));
  }
}
.menu .label {
  margin: var(--space-2) var(--space-2) var(--space-1);
}
.bb {
  .menu-list {
    margin: 0 0 var(--space-2);
    padding: 0;
    list-style: none;
  }
}
.menu-list li {
  margin: 0;
}
.bb {
  .menu-item {
    display: block;
    width: 100%;
    padding: var(--space-2);
    border: 0;
    border-radius: var(--radius-md);
    background: transparent;
    color: var(--color-ink);
    font-size: var(--text-sm);
    text-align: left;
    text-decoration: none;
    cursor: pointer;
  }
}
.menu-item:hover,
.menu-item[aria-current='page'] {
  background: var(--color-accent-soft);
  color: var(--color-ink);
}
.menu-item[aria-current='page'] {
  font-weight: 600;
}
.menu .hint {
  display: block;
  margin: 0 var(--space-2) var(--space-2);
  color: var(--color-ink-500);
  font-size: var(--text-xs);
}
.bb {
  .gridrow {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3);
  }
  .gridbtn {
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
  }
}
.gridbtn[aria-pressed='true'] {
  background: var(--color-danger);
}
.bb {
  .tool {
    margin-bottom: var(--space-3);
  }
  .checks {
    margin: 0;
    color: var(--color-ink-600);
    font-size: var(--text-sm);
  }
}
.menu-item.-top {
  border-top: 1px solid var(--color-line);
  border-radius: 0;
  color: var(--color-ink-600);
}
.bb {
  .sec {
    padding-top: var(--space-12);
  }
  .h {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3);
    margin: 0 0 var(--space-3);
    font-size: var(--text-2xl);
  }
  .sec > .note {
    margin: 0 0 var(--space-4);
  }
  .h3 {
    margin: 0;
    font-size: var(--text-lead);
  }
  .note {
    max-width: 48rem;
    color: var(--color-ink-600);
  }
  .id {
    font-size: var(--text-sm);
  }
  .muted {
    color: var(--color-ink-500);
  }
  .row {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-1) var(--space-2);
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .group {
    margin-top: var(--space-6);
  }
  .group-head {
    justify-content: space-between;
    width: 100%;
  }
}
.group .note {
  margin-bottom: var(--space-3);
}
.bb {
  .specimen {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }
  .label {
    margin: var(--space-2) 0 0;
    color: var(--color-ink-500);
    font-size: var(--text-xs);
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .cells {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: var(--space-4);
  }
  .cell {
    display: grid;
    justify-items: start;
    gap: var(--space-2);
    max-width: 11rem;
    margin: 0;
  }
}
.cell figcaption {
  margin: 0;
  color: var(--color-ink-500);
  font-size: var(--text-xs);
}
/* Size and state matrices: equal cells, the control centred in a fixed-height stage, its code and copies under it */
.cells.-matrix {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(10.5rem, 1fr));
  align-items: stretch;
  gap: var(--space-3);
  & .cell {
    grid-template-rows: 4.25rem auto;
    align-content: start;
    max-width: none;
    padding: var(--space-3);
    border: 1px dashed var(--color-line-strong);
    border-radius: var(--radius-md);
  }
  & .cell > :first-child {
    align-self: center;
  }
  & figcaption {
    padding-top: var(--space-2);
    border-top: 1px solid var(--color-line);
  }
  &.-wide {
    grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
  }
}
.cell.-dark {
  border-style: solid;
  border-color: var(--color-inverse);
  background: var(--color-inverse);
  color: var(--color-inverse-ink);
  & figcaption {
    border-top-color: var(--color-inverse-line);
    color: var(--color-inverse-ink-600);
  }
  & :deep(.copy-button) {
    color: var(--color-inverse-ink-600);
  }
  & code {
    background: var(--color-inverse-soft);
    color: var(--color-inverse-ink);
  }
}
.cell figcaption {
  display: grid;
  justify-items: start;
  gap: var(--space-1);
}
.bb {
  .cell-name {
    color: var(--color-ink);
    font-size: var(--text-xs);
  }
}
.cell.-dark .cell-name {
  color: var(--color-inverse-ink);
}
.dark.-matrix .cell {
  border-color: var(--color-inverse-line);
}
.dark.-matrix figcaption {
  border-top-color: var(--color-inverse-line);
}
.bb {
  .dark {
    padding: var(--space-4);
    border-radius: var(--radius-md);
    background: var(--color-inverse);
    color: var(--color-inverse-ink);
  }
}
.dark .cell figcaption {
  color: var(--color-inverse-ink-600);
}
.dark :deep(.copy-button) {
  color: var(--color-inverse-ink-600);
}
.bb {
  .swatches {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
    gap: var(--space-3);
    padding: 0;
    list-style: none;
  }
  .swatch {
    display: grid;
    grid-template-columns: 3.5rem minmax(0, 1fr);
    gap: var(--space-3);
    margin: 0;
    padding: var(--space-3);
    border: 1px solid var(--color-line);
    border-radius: var(--radius-md);
    background: var(--color-surface);
  }
  .chip {
    height: 3.5rem;
    border: 1px solid var(--color-line);
    border-radius: var(--radius-sm);
  }
  .swatch-meta {
    display: grid;
    gap: var(--space-1);
    min-width: 0;
  }
  .type {
    display: grid;
    gap: var(--space-1);
    padding: var(--space-4) 0;
    border-bottom: 1px solid var(--color-line);
  }
  .type-sample {
    margin: 0;
    line-height: 1.2;
  }
  .cols {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
    gap: var(--space-8);
  }
  .list {
    display: grid;
    gap: var(--space-3);
    padding: 0;
    list-style: none;
  }
}
.list li {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin: 0;
}
.bb {
  .bar {
    height: 0.75rem;
    border-radius: var(--radius-sm);
    background: var(--color-brand);
  }
  .box {
    width: 3rem;
    height: 3rem;
    border: 1px solid var(--color-line-strong);
    background: var(--color-accent-soft);
  }
}
.box.-white {
  border: 0;
  background: var(--color-surface);
}
.bb {
  .search {
    display: block;
    max-width: 24rem;
    margin-bottom: var(--space-4);
  }
  .toolbar {
    justify-content: space-between;
    width: 100%;
  }
}
.toolbar .search {
  flex: 1;
  margin: 0;
}
.bb {
  .table-wrap {
    position: relative;
    margin-top: var(--space-4);
    overflow-x: auto;
  }
  .crumbs {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    padding: 0;
    color: var(--color-ink-500);
    font-size: var(--text-sm);
    list-style: none;
  }
}
.crumbs li {
  margin: 0;
  & + li::before {
    content: '/';
    margin-right: var(--space-2);
  }
}
.bb {
  .usage {
    margin-top: var(--space-6);
  }
}
.usage.-tags .sample :where(*) {
  outline: 1px dashed var(--color-line-strong);
  outline-offset: 2px;
}
.font-pair {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: var(--space-4);
  margin-block: var(--space-4);
  font-family: var(--font-sans);
  & > div {
    padding: var(--space-4);
    border: 1px solid var(--color-line);
    border-radius: var(--radius-md);
    background: var(--color-surface);
  }
  & p {
    margin: 0;
  }
  & .font-display {
    margin-bottom: var(--space-2);
    font-family: var(--font-display);
    font-size: var(--text-2xl);
  }
}
.theme-samples {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
  gap: var(--space-3);
  margin-top: var(--space-3);
}
.theme-controls {
  display: grid;
  align-content: start;
  gap: var(--space-3);
  & > .btn {
    justify-self: start;
  }
}
.theme-picker {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}
.theme-probes {
  display: none;
}
.theme-preview .table td {
  min-width: 8rem;
  overflow-wrap: anywhere;
}
.token-edit {
  display: block;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: start;
  text-decoration: underline;
  text-underline-offset: 0.2em;
  overflow-wrap: anywhere;
  cursor: text;
}
.token-input {
  width: 100%;
  min-width: 0;
  font: inherit;
}
.token-error {
  display: block;
  color: var(--color-danger);
}
[data-button-theme='base'] {
  --ui-button-background: initial;
  --ui-button-color: initial;
  --ui-button-hover-background: initial;
  --ui-button-hover-color: initial;
  --ui-button-padding-inline: initial;
  --ui-button-font-size: initial;
  --ui-button-small-padding-inline: initial;
  --ui-button-small-font-size: initial;
  --ui-button-big-padding-inline: initial;
  --ui-button-big-font-size: initial;
  background: var(--color-paper);
  color: var(--color-ink);
  font-family: var(--font-sans);
}
.bb .tokens .token-name {
  min-width: 16rem;
  width: 32%;
}
.token-value {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  & code {
    min-width: 9ch; /* a hex colour stays on one line; the table scrolls on a phone */
  }
}
.token-swatch {
  flex: none;
  width: 1rem;
  height: 1rem;
  border: 1px solid var(--color-line-strong);
  border-radius: var(--radius-sm);
}
.bb .tokens code {
  white-space: normal;
  overflow-wrap: anywhere;
}
.bb .table {
  width: 100%;
  & :is(th, td) {
    padding: var(--space-2) var(--space-3);
    border-block-end: 1px solid var(--color-line);
    text-align: start;
    vertical-align: top;
  }
}
.bb {
  .tagged {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 16rem;
    align-items: start;
    gap: var(--space-6);
    margin-bottom: var(--space-6);
  }
  .sample {
    max-width: 42rem;
    min-width: 0;
  }
}
.sample > :deep(:last-child),
.sample > :last-child {
  margin-bottom: 0;
}
.sample.-code {
  margin: 0;
}
.sample :deep(.-hl),
.sample .-hl {
  outline: 2px solid var(--color-brand);
  outline-offset: 3px;
  border-radius: var(--radius-sm);
}
.bb {
  .tag-list {
    display: grid;
    justify-items: start;
    gap: 0.15rem;
    color: var(--color-ink-500);
    padding-top: 0.2rem;
    font-size: var(--text-xs);
    line-height: 1.6;
  }
}
.tag-list code {
  font-size: inherit;
  color: var(--color-ink);
  cursor: help;
}
.bb {
  .tagline {
    line-height: 1.45;
  }
}
.tag-list code:hover,
.tag-list code:focus-visible {
  background: var(--color-brand);
  color: var(--color-brand-contrast);
}
.bb {
  .spec {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    margin-bottom: var(--space-6);
    border: 1px solid var(--color-line);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
    overflow: hidden;
  }
  .plate {
    display: grid;
    gap: var(--space-2);
    padding: var(--space-3) var(--space-4);
    border-bottom: 1px solid var(--color-line);
  }
  .plate-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2) var(--space-3);
  }
  .copies {
    display: inline-flex;
    flex-wrap: wrap;
    gap: var(--space-1);
    margin-left: auto;
  }
  .specs {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
    gap: var(--space-1) var(--space-4);
    margin-top: var(--space-1);
  }
  .spec-line {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    min-width: 0;
    margin: 0;
    font-size: var(--text-sm);
  }
}
.spec-line code {
  overflow-x: auto;
  white-space: nowrap;
  scrollbar-width: thin;
}
.codes {
  display: grid;
  gap: var(--space-1);
  & .spec-key {
    width: 4rem;
  }
}
.bb {
  .spec-key {
    flex: none;
    width: 2.5rem;
    color: var(--color-ink-500);
    font-size: var(--text-xs);
    font-weight: 600;
    text-transform: uppercase;
  }
}
.dark code {
  background: var(--color-inverse-soft);
  color: var(--color-inverse-ink);
}
.bb {
  .hint {
    font-weight: 400;
    letter-spacing: 0;
    text-transform: none;
  }
  .desc {
    margin: 0;
    color: var(--color-ink-600);
    font-size: var(--text-sm);
  }
  .stage {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-4);
    padding: var(--space-6);
    background: var(--color-paper);
  }
  .icons {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr));
    gap: var(--space-3);
    width: 100%;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .icons > .icon {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-rows: 4rem auto;
    align-items: center;
    margin: 0;
    padding: var(--space-2) var(--space-2) var(--space-2) var(--space-3);
    border: 1px solid var(--color-line);
    border-radius: var(--radius-md);
    background: var(--color-surface);
  }
  .icon-box {
    display: grid;
    grid-column: 1 / -1;
    place-items: center;
    height: 100%;
  }
  .icon-name {
    min-width: 0;
    overflow: hidden;
    font-size: var(--text-xs);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .form {
    display: grid;
    gap: var(--space-4);
    width: min(100%, 26rem);
  }
  .stack,
  .wide {
    width: 100%;
  }
  .stack {
    display: grid;
    gap: var(--space-3);
  }
  .choices {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr));
    gap: var(--space-4);
    width: 100%;
    margin: 0;
    padding: 0;
    border: 0;
  }
  .choices > legend {
    margin-bottom: var(--space-3);
    padding: 0;
    font-size: var(--text-sm);
  }
  .choice {
    position: relative;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: baseline;
    gap: var(--space-1) var(--space-2);
    padding: var(--space-4);
    border: 1px solid var(--color-line-strong);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    font-weight: 400;
    cursor: pointer;
    &.-selected {
      border-color: var(--color-brand);
    }
    & > .muted {
      grid-column: 2;
      margin: 0;
    }
  }
  .narrow {
    width: min(100%, 24rem);
  }
  .img {
    width: min(100%, 24rem);
    border-radius: var(--radius-md);
  }
  .media {
    width: min(100%, 16rem);
  }
  .card {
    display: grid;
    gap: var(--space-2);
    padding: var(--space-3);
    border: 1px solid var(--color-line);
    border-radius: var(--radius-md);
    background: var(--color-surface);
  }
}
.card p {
  margin: 0;
}
.bb {
  .modals {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
    gap: var(--space-3);
    width: 100%;
  }
  .modal-card {
    display: grid;
    align-content: start;
    gap: var(--space-2);
    padding: var(--space-4);
    border: 1px dashed var(--color-line-strong);
    border-radius: var(--radius-md);
    background: var(--color-surface);
  }
}
.modal-card p {
  margin: 0;
  font-size: var(--text-sm);
}
.bb {
  .twocol {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
    gap: var(--space-4);
  }
  .thumb {
    padding: 0;
    border: 0;
    border-radius: var(--radius-md);
    overflow: hidden;
    cursor: zoom-in;
  }
}
@media (max-width: 768px) {
  .bb .tagged {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-2);
  }
  .bb .copies {
    margin-left: 0;
  }
}
</style>
