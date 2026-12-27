// Checks the packed package: Nuxt, SSR, production and migration.
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { globSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url));
const work = mkdtempSync(join(process.env.UI_TEST_PARENT || tmpdir(), 'aiall-ui-package-'));
const npm = process.env.npm_execpath
  ? [process.execPath, process.env.npm_execpath]
  : [process.platform === 'win32' ? 'npm.cmd' : 'npm'];
const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8')).packages;
const version = (name) => lock['node_modules/' + name].version;
const local = (name) => join('node_modules', '@ai.all', 'ui', 'bin', name);
const servers = new Set();
let browser;

function run(cwd, [command, ...args], env = {}) {
  const result = spawnSync(command, args, {
    cwd,
    env: { ...process.env, ...env },
    encoding: 'utf8',
    maxBuffer: 4 * 1024 * 1024,
  });
  if (result.status !== 0) {
    throw new Error(
      `${args.join(' ')} failed in ${cwd}\n${result.error ?? ''}\n${result.stdout}\n${result.stderr}`,
    );
  }
  return result.stdout;
}

function put(cwd, file, content) {
  const target = join(cwd, file);
  mkdirSync(resolve(target, '..'), { recursive: true });
  writeFileSync(target, content);
}

function fixture(name, deps) {
  const cwd = join(work, name);
  put(cwd, 'package.json', JSON.stringify({ private: true, type: 'module', dependencies: deps }));
  run(cwd, [...npm, 'install', '--no-audit', '--no-fund', '--include=optional']);
  return cwd;
}

async function serve(cwd, args, readyPath, env = {}) {
  const socket = createServer();
  const port = await new Promise((done, fail) => {
    socket.on('error', fail);
    socket.listen(0, '127.0.0.1', () => {
      const { port } = socket.address();
      socket.close(() => done(port));
    });
  });
  const origin = `http://127.0.0.1:${port}`;
  const server = spawn(
    process.execPath,
    args.map((arg) => (arg === '%PORT%' ? String(port) : arg)),
    {
      cwd,
      env: {
        ...process.env,
        ...env,
        HOST: '127.0.0.1',
        PORT: String(port),
        NUXT_TELEMETRY_DISABLED: '1',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: process.platform !== 'win32',
    },
  );
  const stop = () => {
    if (!server.pid || !servers.delete(stop)) return;
    try {
      if (process.platform === 'win32') {
        spawnSync('taskkill', ['/pid', String(server.pid), '/T', '/F']);
      } else {
        process.kill(-server.pid, 'SIGTERM');
      }
    } catch (error) {
      if (error.code !== 'ESRCH') throw error;
    }
  };
  servers.add(stop);
  let logs = '';
  for (const stream of [server.stdout, server.stderr])
    stream.on('data', (chunk) => (logs += chunk));
  let exit;
  server.on('exit', (code) => (exit = code));
  for (let attempt = 0; attempt < 120 && exit === undefined; attempt++) {
    try {
      const response = await fetch(origin + readyPath, { signal: AbortSignal.timeout(3000) });
      if (!response.ok) {
        const body = await response.text();
        if (response.status === 503 && body.includes('__NUXT_LOADING__')) {
          await setTimeout(500);
          continue;
        }
        throw new Error(
          `HTTP ${response.status} at ${origin + readyPath}\n${logs}\n${body.slice(0, 1500)}`,
        );
      }
      return { origin, stop };
    } catch (error) {
      if (error.message.startsWith('HTTP ')) throw error;
      await setTimeout(500);
    }
  }
  throw new Error(`Server did not start: ${args.join(' ')}\n${logs}`);
}

async function html(origin, path, expected) {
  const response = await fetch(origin + path);
  assert.equal(response.status, 200, path);
  const text = await response.text();
  assert.match(text, expected, path);
  return text;
}

async function inspect(origin, name, check) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  const issues = [];
  page.on('pageerror', (error) => issues.push(error.message));
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) issues.push(message.text());
  });
  page.on('response', (response) => {
    if (response.url().startsWith(origin) && response.status() >= 400) {
      issues.push(`HTTP ${response.status()} ${response.url()}`);
    }
  });
  await page.route('**/*', (request) =>
    request.request().url().startsWith(origin) || request.request().url().startsWith('data:')
      ? request.continue()
      : request.fulfill({ status: 200, body: '' }),
  );
  try {
    await check(page);
    assert.deepEqual(issues, [], name);
  } catch (error) {
    if (issues.length) console.error(name, issues);
    throw error;
  } finally {
    await page.close();
  }
}

// A site's global classes may share the short names of the brandbook header (.finder, .title). They must not move it.
async function headerKeepsLayout(page) {
  const boxes = () =>
    page.evaluate(() => {
      const box = (node) => {
        const { x, y, width, height } = node.getBoundingClientRect();
        return [x, y, width, height].map(Math.round).join(' ');
      };
      return [...document.querySelectorAll('.kithead, .kithead *')]
        .filter((node) => !node.closest('.kit-drawer, svg'))
        .map((node) => `${node.tagName} ${node.className}: ${box(node)}`);
    });
  await page.evaluate(() => {
    const header = document.createElement('div');
    header.className = 'test-site-header';
    header.style.height = '85px';
    document.body.prepend(header);
  });
  for (const width of [390, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator('.kithead .controls').hover();
    await page.locator('.kithead .finder button').first().click();
    await page.locator('.kithead .finder input').first().waitFor();
    await page.evaluate(() =>
      Promise.all(
        document
          .querySelector('.kithead')
          .getAnimations({ subtree: true })
          .map((animation) => animation.finished),
      ),
    );
    // the panel stands between the site's own header and the heading, on none of them
    const gap = await page.evaluate(() => {
      const rect = (selector) => document.querySelector(selector).getBoundingClientRect();
      const panel = rect('.kithead .controls');
      return {
        above: panel.top - rect('.test-site-header').bottom,
        below: rect('.kithead .title').top - panel.bottom,
      };
    });
    assert.ok(gap.above >= 5 && gap.below >= 0, `panel at ${width}px: ${JSON.stringify(gap)}`);
    const before = await boxes();
    const site = await page.addStyleTag({
      content: await page.evaluate(() => {
        const names = [...document.querySelectorAll('.kithead *')]
          .filter((node) => !node.closest('.kit-drawer, svg'))
          .flatMap((node) => [...node.classList])
          .filter((name) => !name.startsWith('-'));
        return `${[...new Set(names)].map((name) => '.' + name)} {
          position: relative; z-index: 1; display: flex; gap: 33px; inline-size: fit-content;
          margin: 43px; padding: 43px; border: 9px solid; transform: translateY(20px);
        }`;
      }),
    });
    assert.deepEqual(await boxes(), before, `site classes moved the header at ${width}px`);
    await site.evaluate((node) => node.remove());
    await page.keyboard.press('Escape');
  }
}

// A link opens what it names: a folded group, a former tab, a component behind a filter, a section of the site.
async function linksOpenTheirTarget(page, origin) {
  const open = async (path, selector) => {
    await page.goto(origin + path);
    await page.waitForFunction((target) => {
      const node = document.querySelector(target);
      const top = node?.getBoundingClientRect().top;
      return node?.getClientRects().length && top >= -1 && top < innerHeight;
    }, selector);
  };
  await open('/ui?tab=tokens', '#theme-tokens');
  await open('/ui?tab=elements', '#el-usage');
  await open('/ui?tab=foundations#el-index', '#el-index');
  await open('/ui?tab=catalog', '#catalog');
  assert.equal(await page.locator('.bb .fold:visible').count(), 0, 'folds belong to Base');
  await open('/ui?tab=pricing', '#site-pricing');
  await page.waitForFunction(() => scrollY > 0); // the page is live, not only server HTML
  await page.getByText('Pricing of the site').waitFor();
  await page.getByText('Site breadcrumb').waitFor({ state: 'detached' });
  await page.getByRole('button', { name: 'Atoms', exact: true }).click();
  await page.locator('#site-pricing').waitFor({ state: 'detached' });
  await page.locator('#catalog a[href$="#BREADCRUMB-01"]').first().click();
  await page.getByText('Site breadcrumb').waitFor();
}

// The site's own components stand in the same catalogue as the package's, and one search finds everything.
async function siteStandsInTheBrandbook(page, origin) {
  const live = () =>
    page.waitForFunction(() => Boolean(document.querySelector('#__nuxt')?.__vue_app__));
  const find = async (text) => {
    await page.evaluate(() => scrollTo(0, 0));
    await page.locator('.kithead .controls').hover();
    await page.locator('.kithead .finder button').first().click();
    await page.locator('#brandbook-search').fill(text);
    return page.locator('.finder .results button');
  };
  await page.goto(origin + '/ui?tab=components');
  await live();
  const hero = page.locator('#SITE-HeroBlock');
  assert.match(await hero.innerText(), /First screen of the site\./);
  assert.equal(await page.getByText('Live hero').count(), 0, 'a block runs only when asked to');
  await hero.getByRole('button', { name: 'Show HeroBlock' }).click();
  await page.getByText('Live hero').waitFor();
  assert.match(await page.locator('#SITE-PlanCard .stage').innerText(), /It needs title/);
  assert.match(await page.locator('#SITE-UiBreadcrumb').innerText(), /Compare with the original/);
  assert.equal(await page.locator('#catalog a[href$="#SITE-HeroBlock"]').count(), 1);

  assert.match(await (await find('hero')).first().innerText(), /Hero Block/);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await page.waitForURL(/#SITE-HeroBlock$/);
  for (const [text, url] of [
    ['chevron-left', /#icon-chevron-left$/],
    ['radius-base', /#theme-tokens$/],
    ['pricing', /#site-pricing$/],
    ['logo', /tab=logo$/],
  ]) {
    await find(text);
    await page.keyboard.press('Enter');
    await page.waitForURL(url);
  }
  await page.getByText('Logo of the site').waitFor();
  await page.goto(origin + '/ui?tab=logo');
  await page.getByText('Logo of the site').waitFor();

  // two shapes for each colour; the variant of the site colours one button and a whole section
  await page.goto(origin + '/ui?tab=components#BTN-11');
  const corner = (nodes) => [
    ...new Set(nodes.map((x) => parseFloat(getComputedStyle(x).borderRadius))),
  ];
  const pills = await page.locator('#BTN-11 .btn.-pill').evaluateAll(corner);
  const boxes = await page.locator('#BTN-11 .btn.-rect').evaluateAll(corner);
  assert.equal(await page.locator('#BTN-11 .btn.-rect').count(), 16);
  assert.ok(pills.length === 1 && pills[0] > 100, `pills: ${pills}`);
  assert.deepEqual(boxes, [8]);
  const fills = await page
    .locator('#BTN-12 .btn:not(.-outline)')
    .evaluateAll((nodes) => [...new Set(nodes.map((x) => getComputedStyle(x).backgroundColor))]);
  assert.equal(fills.length, 1, `fills of the site variant: ${fills}`);
}

const blocksPage = `<script setup lang="ts">
const pages = [{ title: 'Members', text: 'Fees', to: '/blocks#c' }, { title: 'Castaño', to: '/' }];
const languages = [{ code: 'es', href: '/', note: 'Home page' }, { code: 'en' }, { code: 'fr', soon: true }];
</script>
<template>
  <div>
    <header style="position: sticky; top: 0; z-index: 20; background: white">
      <div class="bar" style="position: relative; display: flex; height: 64px">
        <UiSearch collapsed :entries="pages" action="/find" :go="navigateTo" />
        <UiLangPicker class="full" view="full" :languages="languages" current="en" :go="navigateTo" />
        <UiLangPicker class="codes" :languages="languages" current="en" inline />
        <a class="buy" href="/blocks#d" aria-label="Buy the lamp" data-cursor="Buy"><svg width="60" height="40" /></a>
        <button class="named" type="button" aria-label="Print the page">⎙</button>
        <button class="told" type="button" data-tip="Free until the day before">Cancel</button>
        <UiLangPicker class="single" :languages="languages.slice(1, 2)" current="en" />
      </div>
    </header>
    <main style="--page-nav-top: 64px">
      <UiPageNav />
      <UiSlider v-slot="{ item }" :items="[1, 2, 3, 4, 5]" label="Offers"><div style="height: 99px">{{ item }}</div></UiSlider>
      <section v-for="x in 'abcde'" :id="x" :key="x" style="height: 700px"><h2>Part {{ x }}</h2></section>
    </main>
    <UiTips />
    <UiCursor />
  </div>
</template>
`;
async function blocksWork(page, origin) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(origin + '/blocks');
  await page.locator('.page-nav').waitFor(); // found on the live page
  await page.evaluate(() => (window.sameLoad = true));
  const current = () => page.locator('.page-nav [aria-current]').innerText();

  await page.locator('.page-nav').getByText('Part c').click();
  await page.waitForFunction(
    () => document.querySelector('.page-nav [aria-current]')?.textContent.trim() === 'Part c',
  );
  const gap = await page.evaluate(
    () =>
      document.querySelector('#c').getBoundingClientRect().top -
      document.querySelector('.page-nav').getBoundingClientRect().bottom,
  );
  assert.ok(gap >= 0 && gap < 2, `a section starts ${gap}px below the line`);
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(100);
  assert.equal(await current(), 'Part e');
  await page.getByRole('link', { name: 'Back to top' }).click();
  await page.waitForFunction(() => scrollY === 0);

  // the field takes the row of the header; Escape gives it back with the focus
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  const [field, bar] = await Promise.all(
    ['.site-search > .form', 'header > .bar'].map((x) => page.locator(x).boundingBox()),
  );
  assert.deepEqual(field, bar);
  await page.keyboard.type('castano');
  await page.locator('.site-search .result').waitFor();
  assert.equal(await page.locator('.site-search .status').innerText(), '1 result');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.activeElement?.matches('.opener'));
  await page.keyboard.press('Enter');
  await page.locator('.query').waitFor();
  await page.keyboard.type('membres');
  await page.keyboard.press('Enter');
  await page.waitForURL(/\/blocks#c$/);

  // a slide less than the row on a phone, whole slides on a wide window
  const slider = page.locator('.slider');
  const shown = () =>
    slider.evaluate((el) => {
      const { width } = el.querySelector('.track').getBoundingClientRect();
      return [width / el.querySelector('.slide').offsetWidth, el.querySelectorAll('.dot').length];
    });
  const [three, dots] = await shown();
  assert.ok(three > 3 && three < 3.2 && dots === 3, `${three} slides, ${dots} dots`);
  await slider.getByRole('button', { name: 'Next' }).click();
  await page.waitForFunction(() => document.querySelector('.slider .track').scrollLeft > 400);
  await page.setViewportSize({ width: 390, height: 800 });
  await page.waitForFunction(() => document.querySelectorAll('.slider .dot').length === 5);
  assert.ok((await shown())[0] > 1.1, 'the next slide shows at the edge');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);

  // tips: the name of a button without words, a text of its own that is also its description, and a tap
  const tip = page.locator('.tip:popover-open');
  const told = page.locator('.told');
  await page
    .locator('.named')
    .evaluate((node) => (node.innerHTML = '<svg width="20" height="20" />'));
  await page.locator('.named').hover();
  await tip.waitFor();
  assert.equal((await tip.innerText()).trim(), 'Print the page');
  assert.equal(await tip.getAttribute('aria-hidden'), 'true');
  await tip.hover();
  await page.waitForTimeout(250);
  assert.equal(await tip.count(), 1, 'the tip can be pointed at');
  await page.keyboard.press('Escape');
  assert.equal(await tip.count(), 0);
  await page.mouse.move(5, 700);
  await page.locator('.named').focus();
  await page.keyboard.press('Tab');
  await tip.waitFor();
  assert.equal((await tip.innerText()).trim(), 'Free until the day before');
  const described = await told.getAttribute('aria-describedby');
  assert.equal(described, await tip.getAttribute('id'));
  const box = await tip.boundingBox();
  assert.ok(box.x >= 0 && box.x + box.width <= 390, 'the tip stays in the window');
  await told.evaluate((node) => node.blur());
  assert.equal(await tip.count(), 0);
  assert.equal(await told.getAttribute('aria-describedby'), null);
  const tapOn = (selector) =>
    page.locator(selector).evaluate((node) => {
      const at = { bubbles: true, pointerType: 'touch' };
      node.dispatchEvent(new PointerEvent('pointerover', at));
      node.dispatchEvent(new PointerEvent('pointerdown', at));
      node.click();
    });
  await tapOn('.named');
  await page.waitForTimeout(350);
  assert.equal(await tip.count(), 0, 'a tap on an icon button only does its work');
  await tapOn('.told');
  await tip.waitFor();
  await tapOn('#a h2');
  assert.equal(await tip.count(), 0);

  // the pointer as a label: for a mouse, over its element only, and the press goes to the link
  const cursor = page.locator('.cursor:popover-open');
  const buy = page.locator('.buy');
  await buy.hover();
  await cursor.waitFor();
  assert.equal((await cursor.innerText()).trim(), 'Buy');
  assert.equal(await buy.evaluate((node) => getComputedStyle(node).cursor), 'none');
  await page.waitForTimeout(350);
  assert.equal(await tip.count(), 0, 'one label at a time');
  const [link, over] = [await buy.boundingBox(), await cursor.boundingBox()];
  assert.ok(
    Math.abs(link.x + link.width / 2 - over.x - over.width / 2) < 2,
    'it follows the mouse',
  );
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForURL(/#d$/);
  await page.mouse.move(5, 700);
  await page.waitForFunction(() => !document.querySelector('.cursor:popover-open'));
  assert.notEqual(await buy.evaluate((node) => getComputedStyle(node).cursor), 'none');
  await tapOn('.buy');
  assert.equal(await cursor.count(), 0, 'a finger sees no label');

  assert.equal(await page.locator('.single').count(), 0, 'one language: nothing to choose');
  await page.locator('.full summary').click();
  assert.equal(await page.locator('.full a').count(), 1);
  assert.match(await page.locator('.full a').innerText(), /^Español\s+Home page\s+ES$/);
  assert.equal((await page.locator('.codes').innerText()).replace(/\s+/g, ' ').trim(), 'ES EN');
  assert.match(await page.locator('.full .-soon').innerText(), /^Français\s+FR$/);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.full[open]').count(), 0);
  await page.locator('.full summary').click();
  await page.locator('.full a').click();
  await page.waitForURL(origin + '/');
  assert.equal(await page.evaluate(() => window.sameLoad), true, 'the router of the site is used');
}

const nuxtCli = join('node_modules', 'nuxt', 'bin', 'nuxt.mjs');
const vue = { vue: version('vue') };
const nuxt = { ...vue, nuxt: version('nuxt') };
// a site component and a rule in main.css with the same weight as the package's `.btn.-big`
const siteButton = `<template><UiButton class="link-button -glass" size="big">Site</UiButton></template>
<style>
.btn.link-button.-glass { padding: 7px; }
</style>
`;
const orderPage =
  '<template><main><SiteButton /><UiButton class="main-button -glass" size="big">Main</UiButton></main></template>\n';
const config =
  "export default defineNuxtConfig({ compatibilityDate: '2026-11-26', devtools: { enabled: false } });\n";
const stock =
  '<template>\n  <div>\n    <NuxtRouteAnnouncer />\n    <NuxtWelcome />\n  </div>\n</template>\n';
const manifest = 'ui/.manifest.json';
const css = 'app/assets/css/theme-base.css';
const main = 'app/assets/css/main.css';
const custom =
  ':root { --color-brand: #123456; --ui-button-background: #123456; --ui-test-brand: supported; }\n';
const read = (cwd, file) => readFileSync(join(cwd, file), 'utf8');
const ui = (cwd, ...args) => run(cwd, [process.execPath, local('ui.js'), ...args]);
const packageRef = (environment, fallback) => {
  const value = process.env[environment];
  return value ? `file:${resolve(value)}` : fallback;
};
const ecosystem = {
  '@ai.all/aiall': packageRef('AIALL_TARBALL', '1.4.1'),
  '@ai.all/ds7': packageRef('DS7_TARBALL', '2.17.0'),
};

try {
  console.log(`Package fixtures and screenshots: ${work}`);
  const [archive] = JSON.parse(run(root, [...npm, 'pack', '--json', '--pack-destination', work]));
  const tarball = join(work, archive.filename);
  browser = await chromium.launch();

  const app = fixture('nuxt', { ...nuxt, '@ai.all/ui': tarball });
  put(app, 'nuxt.config.ts', config);
  put(app, 'app/app.vue', stock);
  ui(app, 'init');
  assert.equal(read(app, 'nuxt.config.ts'), config);
  const initial = read(app, manifest);
  ui(app, 'init');
  assert.equal(read(app, manifest), initial);
  assert.throws(() => read(app, 'node_modules/@ai.all/aiall/package.json'), { code: 'ENOENT' });
  assert.throws(() => read(app, 'node_modules/@ai.all/ds7/package.json'), { code: 'ENOENT' });

  const dev = await serve(app, [nuxtCli, 'dev', '--host', '127.0.0.1'], '/ui');
  await html(dev.origin, '/', /href="\/ui"/);
  await html(dev.origin, '/ui?tab=components', /BREADCRUMB-01/);
  await inspect(dev.origin, 'Nuxt dev', async (page) => {
    await page.goto(dev.origin + '/ui');
    await page
      .getByRole('heading', { name: /Brandbook/ })
      .first()
      .waitFor();
    assert.ok(
      await page.evaluate(() =>
        getComputedStyle(document.body).getPropertyValue('--color-paper').trim(),
      ),
    );
    await page.waitForFunction(() => {
      const firstToken = document.querySelector('#c-brand small');
      return firstToken?.textContent && firstToken.textContent !== '…';
    });
    await page.screenshot({ path: join(work, 'brandbook-desktop.png') });
    await page.getByRole('tab', { name: 'Components', exact: true }).first().click();
    await page.waitForURL('**/ui?tab=components');
    await page.locator('#CHIPS-01').waitFor();
    const gridFrame = page.locator('#GRID-01 .cards-frame');
    const grid = page.locator('#GRID-01 .cards');
    await gridFrame.evaluate((node) => (node.style.width = '900px'));
    assert.ok(await grid.evaluate((node) => node.classList.contains('wide')));
    assert.equal(
      await grid.evaluate((node) => getComputedStyle(node).gridTemplateColumns.split(' ').length),
      3,
    );
    await gridFrame.evaluate((node) => (node.style.width = '400px'));
    assert.equal(
      await grid.evaluate((node) => getComputedStyle(node).gridTemplateColumns.split(' ').length),
      1,
    );
    const timelineFrame = page.locator('#TIMELINE-01 .tline-frame');
    const timeline = page.locator('#TIMELINE-01 .tline');
    await timelineFrame.evaluate((node) => (node.style.width = '900px'));
    assert.equal(
      await timeline.evaluate(
        (node) => getComputedStyle(node).gridTemplateColumns.split(' ').length,
      ),
      3,
    );
    await timelineFrame.evaluate((node) => (node.style.width = '400px'));
    assert.equal(
      await timeline.evaluate(
        (node) => getComputedStyle(node).gridTemplateColumns.split(' ').length,
      ),
      1,
    );
    const stepper = page.locator('#STEPPER-01 .stepper');
    await stepper.evaluate((node) => (node.style.width = '400px'));
    assert.equal(
      await page
        .locator('#STEPPER-01 .stepper > .step:not([aria-current="step"]) > .label')
        .first()
        .evaluate((node) => getComputedStyle(node).display),
      'none',
    );
    assert.notEqual(
      await page
        .locator('#STEPPER-01 .stepper > .step[aria-current="step"] > .label')
        .evaluate((node) => getComputedStyle(node).display),
      'none',
    );
    assert.equal(await page.locator('#panel-components dialog').count(), 0);
    await page
      .locator('#MODAL-01')
      .getByRole('button', { name: 'Open', exact: true })
      .first()
      .click();
    await page.locator('dialog[open]').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('dialog[open]').waitFor({ state: 'hidden' });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole('button', { name: 'Grid', exact: true }).click();
    await page.getByRole('button', { name: 'Grid 12', exact: true }).waitFor();
    await page.getByRole('button', { name: 'Grid 12', exact: true }).click();
    await page.keyboard.press('Alt+g');
    await page.keyboard.press('Alt+g');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: join(work, 'brandbook-mobile.png') });
    await headerKeepsLayout(page);
  });
  dev.stop();
  console.log('PASS Nuxt dev, SSR, Brandbook tabs, tokens and developer tools');

  // The source gallery in a site: its server files come from node_modules, where Nitro compiles no TypeScript.
  const pixel = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==',
    'base64',
  );
  mkdirSync(join(app, 'ds/hero'), { recursive: true });
  writeFileSync(join(app, 'ds/hero/pixel.png'), pixel);
  writeFileSync(
    join(app, 'ds/hero/pixel.png.rights.json'),
    JSON.stringify({
      source: 'https://example.test/source',
      licence: 'CC-BY-4.0',
      rights: 'Example holder',
      c2pa: 'signed',
      aiStatus: 'not AI-generated',
    }),
  );
  put(
    app,
    '.gitignore',
    '# Shared defaults\nnode_modules/\n\n# Project-specific rules\n/local-output/\n',
  );
  const galleryConfig = config.replace(
    'defineNuxtConfig({',
    "defineNuxtConfig({ aiallUi: { gallery: { folder: 'ds' } },",
  );
  put(app, 'nuxt.config.ts', galleryConfig);
  const gallery = await serve(app, [nuxtCli, 'dev', '--host', '127.0.0.1'], '/api/ds');
  const listing = await (await fetch(gallery.origin + '/api/ds')).json();
  assert.equal(listing.available, true);
  assert.deepEqual(
    listing.folders.flatMap((folder) => folder.files.map((file) => file.name)),
    ['pixel.png'],
  );
  assert.deepEqual(listing.folders[0].files[0].licence, 'CC-BY-4.0');
  const served = await fetch(gallery.origin + '/ds-files/ds/hero/pixel.png');
  assert.equal(served.status, 200);
  assert.equal(served.headers.get('content-type'), 'image/png');
  assert.equal((await fetch(gallery.origin + '/api/ds/results')).status, 200);
  const gitignore = read(app, '.gitignore');
  assert.match(gitignore, /^\/ds\/$/m);
  assert.ok(gitignore.indexOf('/ds/') < gitignore.indexOf('# Project-specific rules'));
  assert.ok(gitignore.endsWith('/local-output/\n'));
  await html(gallery.origin, '/ui?tab=tools', /href="\/ui\/ds"/);
  await inspect(gallery.origin, 'Nuxt dev gallery', async (page) => {
    await page.goto(gallery.origin + '/ui/ds');
    await page.getByRole('heading', { name: 'Source files' }).waitFor();
    await page.getByText('pixel.png').first().waitFor();
    await page.getByRole('button', { name: 'Open image pixel.png' }).click();
    await page.getByText('Licence', { exact: true }).waitFor();
    await page.getByText('CC-BY-4.0', { exact: true }).waitFor();
    const dialog = page.getByRole('dialog');
    const labelledBy = await dialog.getAttribute('aria-labelledby');
    assert.equal(await page.locator(`[id="${labelledBy}"]`).count(), 1);
    await page.getByRole('button', { name: 'Close' }).click();
    await page.screenshot({ path: join(work, 'gallery-desktop.png') });
    await headerKeepsLayout(page);
  });
  const foreign = { headers: { 'sec-fetch-site': 'cross-site' } };
  assert.equal((await fetch(gallery.origin + '/api/ds', foreign)).status, 403);
  assert.equal((await fetch(gallery.origin + '/ds-files/ds/hero/pixel.png', foreign)).status, 403);
  gallery.stop();
  const managedPage = read(app, 'app/pages/ui.vue');
  put(
    app,
    'app/pages/ui.vue',
    `<script setup lang="ts">
import Brandbook from '@ai.all/ui/templates/ui.vue';
</script>
<template>
  <Brandbook :sections="[{ id: 'pricing', name: 'Pricing' }, { id: 'logo', name: 'Logo', tab: true }]">
    <template #pricing><p>Pricing of the site</p></template>
    <template #logo><p>Logo of the site</p></template>
    <template #UiBreadcrumb><p>Site breadcrumb</p></template>
  </Brandbook>
</template>
`,
  );
  put(
    app,
    'app/components/HeroBlock.vue',
    '<!-- First screen of the site. -->\n<template><p>Live hero</p></template>\n',
  );
  put(
    app,
    'app/components/PlanCard.vue',
    '<script setup lang="ts">\ndefineProps<{ title: string }>();\n</script>\n<template><p>{{ title }}</p></template>\n',
  );
  put(app, 'app/components/ui/UiBreadcrumb.vue', '<template><p>Own breadcrumb</p></template>\n');
  put(app, 'app/pages/blocks.vue', blocksPage);
  const sections = await serve(app, [nuxtCli, 'dev', '--host', '127.0.0.1'], '/ui');
  await inspect(sections.origin, 'Nuxt dev site sections', (page) =>
    linksOpenTheirTarget(page, sections.origin),
  );
  await inspect(sections.origin, 'Shared catalogue, site tab and one search', (page) =>
    siteStandsInTheBrandbook(page, sections.origin),
  );
  await inspect(sections.origin, 'Site search, languages, page navigation and slider', (page) =>
    blocksWork(page, sections.origin),
  );
  sections.stop();
  for (const file of [
    'app/components/HeroBlock.vue',
    'app/components/PlanCard.vue',
    'app/components/ui/UiBreadcrumb.vue',
    'app/pages/blocks.vue',
  ])
    rmSync(join(app, file));
  put(app, 'app/pages/ui.vue', managedPage);
  // an update keeps the site's gallery setting, and the gallery still serves afterwards
  ui(app, 'update');
  assert.equal(read(app, 'nuxt.config.ts'), galleryConfig);
  const updated = await serve(app, [nuxtCli, 'dev', '--host', '127.0.0.1'], '/api/ds');
  assert.equal((await (await fetch(updated.origin + '/api/ds')).json()).available, true);
  assert.equal((await fetch(updated.origin + '/ui/ds')).status, 200);
  updated.stop();
  // a production build carries neither the page nor the API, whatever aiallUi.gallery says
  run(app, [process.execPath, nuxtCli, 'build'], { NUXT_TELEMETRY_DISABLED: '1' });
  const closed = await serve(app, ['.output/server/index.mjs'], '/');
  assert.equal((await fetch(closed.origin + '/api/ds')).status, 404);
  assert.equal((await fetch(closed.origin + '/ds-files/hero/pixel.png')).status, 404);
  assert.equal((await fetch(closed.origin + '/ui/ds')).status, 404);
  closed.stop();
  put(app, 'nuxt.config.ts', config);
  console.log(
    'PASS source gallery: dev API, images and page; kept by an update; closed in production',
  );

  put(app, 'app/assets/css/theme.css', `@layer theme { ${custom} }\n`);
  put(
    app,
    'app/components/ui/UiBreadcrumb.vue',
    '<template><nav data-local-breadcrumb>Local trail</nav></template>\n',
  );
  put(
    app,
    'app/pages/probe.vue',
    // `useTurns` without an import: the module registers it
    '<script setup>const turns = typeof useTurns;</script>\n<template><main :data-turns="turns"><UiButton>Package button</UiButton><UiBreadcrumb /></main></template>\n',
  );
  put(app, 'app/components/SiteButton.vue', siteButton);
  put(app, 'app/pages/order.vue', orderPage);
  put(app, 'app/assets/css/extra.css', '.btn.main-button.-glass { padding: 7px; }\n');
  const mainCss = read(app, main);
  put(app, main, mainCss + "@import './extra.css';\n");
  run(app, [process.execPath, nuxtCli, 'build'], { NUXT_TELEMETRY_DISABLED: '1' });
  const bundled = await serve(app, ['.output/server/index.mjs'], '/order');
  await inspect(
    bundled.origin,
    'Site classes win over ui styles in a new project',
    async (page) => {
      const paddings = () =>
        page
          .locator('.btn.-glass')
          .evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).paddingLeft));
      await page.goto(bundled.origin + '/order');
      assert.deepEqual(await paddings(), ['7px', '7px']);
      await page.goto(bundled.origin + '/probe');
      await page.waitForFunction(() => Boolean(document.querySelector('#__nuxt')?.__vue_app__));
      await page.evaluate(() =>
        document
          .querySelector('#__nuxt')
          .__vue_app__.config.globalProperties.$router.push('/order'),
      );
      await page.locator('.btn.-glass').first().waitFor();
      assert.deepEqual(await paddings(), ['7px', '7px']);
    },
  );
  bundled.stop();
  put(app, main, mainCss);
  // styles per component, set in nuxt.config.ts over the module file of a new project
  put(
    app,
    'nuxt.config.ts',
    config.replace('defineNuxtConfig({', 'defineNuxtConfig({ aiallUi: { css: true },'),
  );
  run(app, [process.execPath, nuxtCli, 'build'], { NUXT_TELEMETRY_DISABLED: '1' });
  assert.ok(globSync('.output/public/_nuxt/UiButton*.css', { cwd: app }).length);
  const lean = await serve(app, ['.output/server/index.mjs'], '/probe');
  await html(lean.origin, '/probe', /data-turns="function"[\s\S]*Package button/);
  assert.doesNotMatch(await html(lean.origin, '/', /Welcome/), /href="\/ui"/);
  assert.equal((await fetch(lean.origin + '/ui')).status, 404);
  for (const file of globSync('.output/**/*.{mjs,js,css}', { cwd: app })) {
    assert.doesNotMatch(read(app, file), /dev-grid__|lightbox__|Brandbook of the site/, file);
  }
  await inspect(lean.origin, 'Nuxt modular production CSS', async (page) => {
    await page.goto(lean.origin + '/probe');
    const button = page.getByRole('button', { name: 'Package button' });
    assert.equal(await button.evaluate((node) => getComputedStyle(node).display), 'inline-flex');
    assert.equal(
      await button.evaluate((node) => getComputedStyle(node).backgroundColor),
      'rgb(18, 52, 86)',
    );
  });
  lean.stop();
  console.log('PASS default production artifacts exclude Brandbook and developer overlays');
  put(
    app,
    'nuxt.config.ts',
    config.replace(
      'defineNuxtConfig({',
      "defineNuxtConfig({ aiallUi: { brandbook: true, devTools: true, css: 'bundle' },",
    ),
  );
  const build = run(app, [process.execPath, nuxtCli, 'build'], { NUXT_TELEMETRY_DISABLED: '1' });
  assert.doesNotMatch(build, /NUXT_B300[1279]/);
  const preview = await serve(app, [nuxtCli, 'preview'], '/probe', {
    NUXT_PUBLIC_UI_DEV_TOOLS: 'off',
  });
  await html(preview.origin, '/probe', /Package button[\s\S]*Local trail/);
  await html(preview.origin, '/ui?tab=components', /id="BTN-01"/);
  await inspect(preview.origin, 'Nuxt production preview', async (page) => {
    await page.goto(preview.origin + '/ui?tab=tools');
    await page.locator('#t-about p').filter({ hasText: 'uiDevTools is off' }).waitFor();
    assert.equal(await page.locator('.dev-grid').count(), 0);
    await page.goto(preview.origin + '/ui?tab=components');
    await page.locator('#CHIPS-01').waitFor();
    assert.equal(await page.locator('[data-local-breadcrumb]').count(), 0);
    await page.goto(preview.origin + '/probe');
    const button = page.getByRole('button', { name: 'Package button' });
    await button.waitFor();
    assert.deepEqual(await button.evaluate((node) => [...node.classList]), ['btn']);
    assert.equal(await button.evaluate((node) => getComputedStyle(node).minHeight), '44px');
    assert.equal(await button.evaluate((node) => getComputedStyle(node).display), 'inline-flex');
    assert.equal(
      await button.evaluate((node) => getComputedStyle(node).backgroundColor),
      'rgb(18, 52, 86)',
    );
    assert.equal(
      await page.evaluate(() =>
        getComputedStyle(document.body).getPropertyValue('--ui-test-brand').trim(),
      ),
      'supported',
    );
  });
  preview.stop();
  console.log('PASS Nuxt production build, preview, SSR and local precedence');

  const overlays = await serve(app, ['.output/server/index.mjs'], '/ui', {
    NUXT_PUBLIC_UI_DEV_TOOLS: 'always',
  });
  await inspect(overlays.origin, 'Nuxt production developer tools', async (page) => {
    await page.goto(overlays.origin + '/ui');
    await page.waitForFunction(() => {
      const firstToken = document.querySelector('#c-brand small');
      return firstToken?.textContent && firstToken.textContent !== '…';
    });
    await page.getByRole('tab', { name: 'Tools', exact: true }).click();
    await page.waitForURL('**/ui?tab=tools');
    await page.getByText('Show width × height and breakpoint', { exact: true }).click();
    await page.locator('.dev-grid .size').waitFor();
    await page.reload();
    await page.locator('.dev-grid .size').waitFor();
    await page.keyboard.press('Alt+r');
    await page.locator('.dev-grid .rhythm').waitFor();
    await page.keyboard.press('Alt+o');
    await page.locator('html.dev-outlines').waitFor();
    await page.keyboard.press('Alt+a');
    await page.getByRole('complementary', { name: 'Page audit' }).waitFor();
    await page.keyboard.press('Alt+a');
    await page.goto(overlays.origin + '/probe');
    await page.waitForFunction(() => Boolean(document.querySelector('#__nuxt')?.__vue_app__));
    await page.evaluate(() => {
      const main = document.querySelector('main');
      if (!main) throw new Error('Audit fixture requires a main element.');
      main.insertAdjacentHTML(
        'afterbegin',
        '<h1>Visible heading</h1><section hidden><h1>Hidden heading</h1></section>',
      );
    });
    assert.equal(await page.locator('h1:visible').count(), 1);
    await page.keyboard.press('Alt+a');
    const audit = page.getByRole('complementary', { name: 'Page audit' });
    await audit.waitFor();
    await audit.getByRole('button', { name: 'Re-check' }).click();
    assert.doesNotMatch(await audit.innerText(), /Page has 2 h1/);
  });
  await inspect(overlays.origin, 'Developer grid and rhythm', async (page) => {
    const block = (style) =>
      `<section style="background:#eee"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E" alt="" style="width:100%;height:40px"><div class="wrap" style="${style}"><p style="max-width:500px;margin-inline:auto">Prose</p><p style="max-width:500px;margin-inline:auto">Prose</p><div style="display:grid;grid-template-columns:var(--cols-4) minmax(0,1fr);column-gap:var(--grid-gutter)"><i>a</i><i class="second">b</i></div></div></section>`;
    const layouts = {
      'max-width and padding': 'max-width:1232px;margin-inline:auto;padding-inline:32px',
      'width: min()': 'width:min(100% - 40px,73rem);margin-inline:auto',
      'padding only': 'padding-inline:max(24px,(100% - 73rem) / 2)',
    };
    await page.goto(overlays.origin + '/probe');
    await page.waitForFunction(() => Boolean(document.querySelector('#__nuxt')?.__vue_app__));
    const fill = (html) =>
      page.evaluate((html) => (document.querySelector('main').innerHTML = html), html);
    // full-width backgrounds and photos, no data-dev-grid: the grid still stands on the content container
    await fill(block(layouts['padding only']).repeat(3));
    await page.keyboard.press('Alt+g');
    for (const [name, style] of Object.entries(layouts)) {
      // one narrow centred block, such as a form, is not the container
      const narrow = `<section style="padding-inline:max(24px,(100% - 73rem) / 2)"><div style="max-width:600px;margin-inline:auto">Form</div></section>`;
      await fill(block(style).repeat(3) + narrow);
      for (const width of [390, 820, 1440, 1920, 2560]) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(100);
        const off = await page.evaluate(() => {
          const wrap = document.querySelector('.wrap');
          const css = getComputedStyle(wrap);
          const rect = wrap.getBoundingClientRect();
          const left = rect.left + parseFloat(css.paddingLeft);
          const right = rect.right - parseFloat(css.paddingRight);
          const lines = document.querySelector('.dev-grid .lines').getBoundingClientRect();
          const second = document.querySelector('.second').getBoundingClientRect().left;
          const columns = [...document.querySelectorAll('.dev-grid .lines i')];
          return Math.max(
            Math.abs(lines.left - left),
            Math.abs(lines.right - right),
            // the part after --cols-4 starts on column 5
            Math.abs(columns[4].getBoundingClientRect().left - second),
          );
        });
        assert.ok(off < 0.5, `${name} at ${width}px: the grid is ${off}px off the container`);
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    const grid = page.locator('.dev-grid > .btn');
    assert.equal((await grid.innerText()).trim(), 'Grid 12');
    await fill('<p>No container</p>');
    await grid.filter({ hasText: 'no container' }).waitFor();
    await fill('<div data-dev-grid style="width:700px;height:500px">Named</div>');
    await grid.filter({ hasNotText: 'no container' }).waitFor();
    assert.equal(await page.locator('.dev-grid .lines').evaluate((node) => node.offsetWidth), 700);
    // the rhythm lines scroll with the page they measure
    await fill('<div style="height:3000px"></div>');
    await page.keyboard.press('Alt+r');
    const gap = () =>
      page.evaluate(
        () =>
          document.querySelector('.dev-grid .rhythm').getBoundingClientRect().top -
          document.querySelector('main').getBoundingClientRect().top,
      );
    await page.waitForTimeout(100);
    assert.ok(Math.abs(await gap()) < 0.5);
    await page.evaluate(() => scrollTo(0, 333));
    assert.ok(Math.abs(await gap()) < 0.5);
  });
  await inspect(overlays.origin, 'One radius for the site', async (page) => {
    for (const [value, expected] of [
      ['0', '0px'],
      ['1px', '1px'],
    ]) {
      await page.goto(overlays.origin + '/ui?tab=components');
      await page.locator('#CHIPS-01').waitFor();
      await page.addStyleTag({ content: `:root { --radius-base: ${value} }` });
      const other = await page.evaluate((expected) => {
        const round = '.switch *, .spinner, input[type="radio"]'; // round by meaning
        const wrong = [...document.querySelectorAll('#t-components *, .bb .spec *')].filter(
          (el) => {
            const css = getComputedStyle(el).borderRadius;
            return css !== '0px' && css !== expected && !el.matches(round);
          },
        );
        return wrong.map((el) => `${el.tagName}.${el.className}`);
      }, expected);
      assert.deepEqual(other, [], `--radius-base: ${value}`);
      const thumb = page.locator('.switch .thumb').first();
      assert.equal(await thumb.evaluate((el) => getComputedStyle(el).borderRadius), '9999px');
    }
  });
  overlays.stop();
  console.log('PASS production overlay modes, shortcuts, persistence, content grid and radius');

  const previous = process.env.UI_TEST_PREVIOUS || '0.2.0-beta.0';
  const integrated = fixture('ecosystem', { ...nuxt, ...ecosystem, '@ai.all/ui': previous });
  put(integrated, 'nuxt.config.ts', config);
  put(integrated, 'app/app.vue', stock);
  run(integrated, [process.execPath, 'node_modules/@ai.all/ds7/bin/ds7.js', 'init', '--yes']);
  ui(integrated, 'init');
  const oldPage = read(integrated, 'app/pages/ui.vue');
  put(integrated, css, read(integrated, css) + custom);
  const customisation = read(integrated, css);
  run(integrated, [...npm, 'install', '--no-audit', '--no-fund', tarball]);
  assert.match(ui(integrated, 'status'), /manifest absent/);
  assert.match(ui(integrated, 'update', '--dry-run'), /Preserve app\/assets\/css\/theme-base.css/);
  assert.match(ui(integrated, 'diff'), /app\/pages\/ui.vue/);
  assert.equal(read(integrated, 'app/pages/ui.vue'), oldPage);
  ui(integrated, 'update');
  assert.match(read(integrated, 'app/pages/ui.vue'), /import Brandbook/);
  assert.equal(read(integrated, css), customisation);
  const newManifest = read(integrated, manifest);
  const cli = 'node_modules/@ai.all/aiall/bin/cli.js';
  for (const command of ['sync', 'check']) run(integrated, [process.execPath, cli, command]);
  ui(integrated, 'check', '--strict');
  const ecosystemDev = await serve(integrated, [nuxtCli, 'dev', '--host', '127.0.0.1'], '/ui');
  await html(ecosystemDev.origin, '/ui?tab=components', /CHIPS-01/);
  ecosystemDev.stop();
  ui(integrated, 'rollback', '--dry-run');
  assert.equal(read(integrated, manifest), newManifest);
  ui(integrated, 'rollback');
  assert.equal(read(integrated, 'app/pages/ui.vue'), oldPage);
  assert.equal(read(integrated, css), customisation);
  assert.throws(() => read(integrated, manifest), { code: 'ENOENT' });
  ui(integrated, 'update');
  assert.equal(read(integrated, css), customisation);
  assert.ok(read(integrated, main));
  console.log('PASS AI-ALL + DS7, migration, dry-run, rollback and custom token preservation');

  const vite = fixture('vite', {
    ...vue,
    vite: version('vite'),
    '@vitejs/plugin-vue': version('@vitejs/plugin-vue'),
    '@ai.all/ui': tarball,
  });
  assert.throws(() => read(vite, 'node_modules/nuxt/package.json'), { code: 'ENOENT' });
  put(
    vite,
    'vite.config.mjs',
    "import vue from '@vitejs/plugin-vue';\nexport default { plugins: [vue()] };\n",
  );
  put(
    vite,
    'index.html',
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="icon" href="data:,"><title>Vue fixture</title></head><body><div id="app"></div><script type="module" src="/main.js"></script></body></html>\n',
  );
  put(
    vite,
    'main.js',
    "import { createApp } from 'vue';\nimport App from './App.vue';\nimport '@ai.all/ui/styles/foundation.css';\ncreateApp(App).mount('#app');\n",
  );
  const components = archive.files.filter(({ path }) =>
    /^dist\/components\/Ui\w+\.mjs$/.test(path),
  );
  assert.equal(components.length, 38);
  put(
    vite,
    'ssr.mjs',
    `
    import assert from 'node:assert/strict';
    import { createSSRApp, h } from 'vue';
    import { renderToString } from 'vue/server-renderer';
    import { UiButton } from '@ai.all/ui';
    import { searchEntries, smallWords } from '@ai.all/ui/search';
    const pages = [
      { title: 'Restaurante', text: 'Castaño Gastronomía', keys: 'bar carta' },
      { title: 'Hazte socio', text: 'Ventajas, cuota y alta', keys: 'carné' },
      { title: 'Trámites', text: 'Hacerte socio y más' },
    ];
    const found = (text) => searchEntries(pages, text, { skip: smallWords.es }).map((x) => x.title);
    assert.deepEqual(found('CASTANO'), ['Restaurante']);
    assert.deepEqual(found('socios'), ['Hazte socio', 'Trámites']);
    assert.deepEqual(found('cuota de socio'), ['Hazte socio']);
    assert.deepEqual(found('cuota bar'), []);
    assert.deepEqual(found('restaurnate'), ['Restaurante']);
    assert.deepEqual(found('tienda'), []);
    assert.deepEqual(found('  '), []);
    assert.match(await renderToString(createSSRApp(() => h(UiButton, null, () => 'Server ESM'))), /data-v-.*Server ESM/);
  `,
  );
  run(vite, [process.execPath, 'ssr.mjs']);
  put(
    vite,
    'App.vue',
    `<script setup>
import { defineAsyncComponent, ref } from 'vue';
import UiButton from '@ai.all/ui/styled/UiButton';
import UiChips from '@ai.all/ui/styled/UiChips';
import UiConsent from '@ai.all/ui/styled/UiConsent';
import UiCounter from '@ai.all/ui/styled/UiCounter';
import UiField from '@ai.all/ui/styled/UiField';
import UiPriceBox from '@ai.all/ui/styled/UiPriceBox';
import UiSelect from '@ai.all/ui/styled/UiSelect';
import UiMedia from '@ai.all/ui/styled/UiMedia';
import UiSliderNav from '@ai.all/ui/styled/UiSliderNav';
import UiSwitch from '@ai.all/ui/styled/UiSwitch';
import UiUnsubscribe from '@ai.all/ui/styled/UiUnsubscribe';
import UiAiLabel from '@ai.all/ui/styled/UiAiLabel';
import UiWithdrawal from '@ai.all/ui/styled/UiWithdrawal';
import UiAgeGate from '@ai.all/ui/styled/UiAgeGate';
import UiDataRequest from '@ai.all/ui/styled/UiDataRequest';
import UiTabs from '@ai.all/ui/styled/UiTabs';
import { useTurns } from '@ai.all/ui/turns';
import LegacyIcon from '@ai.all/ui/components/ui/UiIcon.vue';
const Lightbox = defineAsyncComponent(() => import('@ai.all/ui/styled/UiLightbox'));
const open = ref(false);
const query = new URLSearchParams(location.search);
const consentPage = query.has('consent');
const version = Number(query.get('consent')) || 1;
const view = ref('');
const count = ref(0.2);
const settings = ref(false);
const choice = ref(null);
const purposes = [{ id: 'analytics', label: 'Analytics' }, { id: 'marketing', label: 'Marketing' }];
const show = ref(null);
const slide = ref(0);
const { playing } = useTurns(slide, () => 3, show, { seconds: 1 });
const views = ['one', 'two', 'three'].map((id) => ({ id, label: id }));
</script>
<template>
  <UiChips :options="['Red', 'Blue']" />
  <div style="--btn-bg: rgb(1, 2, 3)">
    <UiButton @click="open = true">Open image</UiButton>
  </div>
  <UiTabs v-model="view" :tabs="views" label="Views" />
  <UiCounter v-model="count" label="Amount" :step="0.1" />
  <UiPriceBox locale="en" currency="EUR" base-label="Base" :base="12.5" extras-label="Extras" :extras="2" total-label="Total" :total="14.5" />
  <UiButton href="/next" loading>Next page</UiButton>
  <form>
    <UiField label="Email" name="email" kind="email" />
    <UiField label="Code" name="code" disabled />
    <UiSelect label="Plan" name="plan" :options="[{ value: 'a', label: 'A' }]" />
    <UiSwitch :model-value="true" label="News" name="news" value="yes" />
  </form>
  <LegacyIcon name="check" />
  <UiPriceBox selected locale="en" base-label="Base" :base="1" extras-label="Extras" :extras="0" total-label="Plan" :total="1" renewal-label="Renews" renewal-text="Every month" cancellation-label="Cancel" cancellation-text="Same channel as sign-up" />
  <UiMedia alt="Photo" ratio="4 / 1" caption="A caption that stays whole" style="width: 120px" />
  <UiUnsubscribe email="person@example.com" token="test-token" />
  <UiAiLabel text="Disclosure example" provenance-url="/provenance" />
  <UiWithdrawal />
  <UiAgeGate :min-age="16" />
  <UiDataRequest />
  <section ref="show" class="show"><b>{{ slide }}</b><UiSliderNav v-model="slide" v-model:playing="playing" :count="3" /></section>
  <div v-if="consentPage">
    <UiConsent v-model:open="settings" title="Cookies" :version="version" :categories="purposes" @consent="choice = $event">
      <a href="/cookies">Cookie policy</a>
    </UiConsent>
    <div style="height: 200vh"></div>
    <button type="button" @click="settings = true">Cookie settings</button>
    <output>{{ choice ? choice.analytics + '/' + choice.marketing : 'none' }}</output>
  </div>
  <Lightbox v-if="open" :open="open" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8'/%3E" alt="Example" @close="open = false" />
</template>
`,
  );
  const tsc = join(root, 'node_modules', 'typescript', 'bin', 'tsc');
  put(
    vite,
    'consumer.ts',
    `
    import { UiButton } from '@ai.all/ui';
    import UiChips from '@ai.all/ui/styled/UiChips';
    const size: InstanceType<typeof UiButton>['$props']['size'] = 'small';
    const chips: InstanceType<typeof UiChips>['$props']['options'] = ['Red'];
    // @ts-expect-error Unknown size.
    const invalid: InstanceType<typeof UiButton>['$props']['size'] = 'missing';
    export { size, chips, invalid };
  `,
  );
  run(vite, [
    process.execPath,
    tsc,
    '--noEmit',
    '--strict',
    '--skipLibCheck',
    '--module',
    'esnext',
    '--moduleResolution',
    'bundler',
    '--target',
    'es2022',
    'consumer.ts',
  ]);
  const viteCli = 'node_modules/vite/bin/vite.js';
  run(vite, [process.execPath, viteCli, 'build']);
  const vitePreview = await serve(
    vite,
    [viteCli, 'preview', '--host', '127.0.0.1', '--port', '%PORT%'],
    '/',
  );
  await inspect(vitePreview.origin, 'Vue/Vite production', async (page) => {
    await page.goto(vitePreview.origin);
    const button = page.getByRole('button', { name: 'Open image' });
    await button.waitFor();
    assert.equal(await button.evaluate((node) => getComputedStyle(node).display), 'inline-flex');
    assert.equal(
      await button.evaluate((node) => getComputedStyle(node).backgroundColor),
      'rgb(1, 2, 3)',
    );
    await page.getByText('Red', { exact: true }).waitFor();
    assert.equal(await page.locator('.lightbox').count(), 0);
    assert.equal(
      await page.evaluate(() =>
        performance.getEntriesByType('resource').some((entry) => /UiLightbox/.test(entry.name)),
      ),
      false,
    );
    await button.click();
    await page.locator('dialog[open]').waitFor();
    assert.equal(
      await page.evaluate(() =>
        performance.getEntriesByType('resource').some((entry) => /UiLightbox/.test(entry.name)),
      ),
      true,
    );
    // closed or removed while open, the lightbox gives focus back
    await page.keyboard.press('Escape');
    await page.locator('.lightbox').waitFor({ state: 'detached' });
    assert.equal(await button.evaluate((node) => node === document.activeElement), true);
    await button.click();
    await page.locator('dialog[open]').waitFor();
    await page.locator('.lightbox').getByRole('button', { name: 'Close' }).click();
    await page.locator('.lightbox').waitFor({ state: 'detached' });
    assert.equal(await button.evaluate((node) => node === document.activeElement), true);
    assert.equal(await page.evaluate(() => document.documentElement.style.overflow), '');

    // tabs: reachable with no selection, then Home and End
    const selected = () => page.locator('.tabs [aria-selected="true"]').textContent();
    assert.equal(await page.locator('.tabs [tabindex="0"]').textContent(), 'one');
    await page.locator('.tabs [tabindex="0"]').focus();
    await page.keyboard.press('End');
    assert.equal((await selected()).trim(), 'three');
    await page.keyboard.press('Home');
    assert.equal((await selected()).trim(), 'one');

    const amount = page.getByRole('spinbutton', { name: 'Amount' });
    await amount.press('ArrowUp');
    assert.equal(await amount.inputValue(), '0.3');
    await amount.fill('');
    await amount.blur();
    assert.equal(await amount.inputValue(), '0.3');
    assert.match(
      await page.locator('.pbox').first().textContent(),
      /€12\.50[\s\S]*\+€2(?!\.)[\s\S]*€14\.50/,
    );
    await page.getByText('Every month').waitFor();
    await page.getByText('Same channel as sign-up').waitFor();
    await page.getByRole('button', { name: 'Confirm unsubscribe' }).click();
    await page.getByRole('status').getByText('Unsubscribe request confirmed.').waitFor();
    await page.getByText('Disclosure example').waitFor();
    await page.getByRole('link', { name: 'View provenance' }).waitFor();
    await page.getByLabel('Order or contract').fill('ORDER-1');
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByLabel('Name').fill('Customer');
    await page.getByLabel('Acknowledgement address').fill('customer@example.com');
    await page.getByRole('button', { name: 'Confirm withdrawal' }).click();
    await page.getByRole('status').getByText('Withdrawal request confirmed.').waitFor();
    await page.getByText('Minimum age: 16').waitFor();
    await page.getByRole('button', { name: 'I meet the age requirement' }).click();
    await page.getByText('Minimum age: 16').waitFor({ state: 'detached' });
    const dataRequest = page.locator('.data-request');
    await dataRequest.getByLabel(/Email/).fill('person@example.com');
    await dataRequest.getByLabel('Request').selectOption('delete');
    await dataRequest.getByRole('button', { name: 'Send request' }).click();
    await dataRequest.getByRole('status').getByText('Data request recorded.').waitFor();
    const busy = page.getByRole('link', { name: 'Next page' });
    assert.equal(await busy.getAttribute('href'), null);

    // form controls carry their name; an error goes away as soon as the value is right
    const email = page.locator('form').first().getByLabel(/Email/);
    await email.fill('nobody');
    await email.blur();
    await page.locator('.field .error').waitFor();
    await email.fill('nobody@example.com');
    await page.locator('.field .error').waitFor({ state: 'detached' });
    await page.getByLabel('Plan').selectOption('a');
    assert.deepEqual(await page.evaluate(() => [...new FormData(document.querySelector('form'))]), [
      ['email', 'nobody@example.com'],
      ['plan', 'a'],
      ['news', 'yes'],
    ]);
  });
  await inspect(vitePreview.origin, 'Slider that turns by itself', async (page) => {
    await page.goto(vitePreview.origin);
    const show = page.locator('.show');
    const slide = () => show.locator('b').textContent();
    const moves = async () => {
      const before = await slide();
      await page.waitForTimeout(1400);
      return (await slide()) !== before;
    };
    assert.equal(await moves(), true);
    await show.hover();
    assert.equal(await moves(), false, 'it waits under the pointer');
    await show.getByRole('button', { name: 'Pause' }).click();
    // Play works although the pointer and the focus are still on the button
    await show.getByRole('button', { name: 'Play' }).click();
    assert.equal(await moves(), true);
    await show.getByRole('button', { name: 'Next' }).click();
    await show.getByRole('button', { name: 'Play' }).waitFor();
    await page.mouse.move(0, 0);
    assert.equal(await moves(), false, 'a choice by hand stops it');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    await show.getByRole('button', { name: 'Play' }).waitFor();
    assert.equal(await moves(), false, 'reduced motion: no start');

    // the mark lies half outside the chosen box, and a caption is outside the cropped frame
    const mark = await page.locator('.edge-mark').evaluate((node) => {
      const box = node.parentElement.getBoundingClientRect();
      const { top, height } = node.getBoundingClientRect();
      return Math.abs(top + height / 2 - box.top);
    });
    assert.ok(mark <= 1.5, `edge mark is ${mark}px off the border`);
    const figure = page.locator('figure.media');
    assert.equal(await figure.evaluate((node) => getComputedStyle(node).overflow), 'visible');
    assert.ok((await figure.locator('figcaption').boundingBox()).height > 30);
  });
  await inspect(vitePreview.origin, 'UiConsent', async (page) => {
    const bar = page.getByRole('region', { name: 'Cookies' });
    const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('ui-consent')));
    const press = (name) => bar.locator(`[data-consent="${name}"]`).click();
    const result = page.locator('output');
    const visit = (version = 1) => page.goto(`${vitePreview.origin}/?consent=${version}`);
    const fresh = async () => {
      await page.evaluate(() => localStorage.clear());
      await visit();
      await bar.waitFor();
    };

    // first visit: asks, stores nothing, leaves the focus alone, and the three buttons look the same
    await visit();
    await bar.waitFor();
    assert.equal(await stored(), null);
    assert.equal(await page.evaluate(() => document.activeElement === document.body), true);
    const looks = await bar.locator('.btn').evaluateAll((nodes) =>
      nodes.map((node) => {
        const { backgroundColor, color, fontWeight } = getComputedStyle(node);
        const { width, height, top } = node.getBoundingClientRect();
        return [backgroundColor, color, fontWeight, width, height, top].map(String).join();
      }),
    );
    assert.equal(looks.length, 3);
    assert.equal(new Set(looks).size, 1, looks.join(' | '));

    // on a phone the three are stacked and nothing sticks out
    await page.setViewportSize({ width: 390, height: 800 });
    const phone = await bar.evaluate((node) => ({
      lefts: new Set([...node.querySelectorAll('.btn')].map((b) => b.offsetLeft)).size,
      widths: new Set([...node.querySelectorAll('.btn')].map((b) => b.offsetWidth)).size,
      overflow: node.scrollWidth - node.clientWidth,
    }));
    assert.deepEqual(phone, { lefts: 1, widths: 1, overflow: 0 });
    await page.setViewportSize({ width: 1440, height: 960 });

    // the bar never covers the focused element, at the end of the page included
    const footer = page.getByRole('button', { name: 'Cookie settings' });
    await footer.focus();
    const covered = await footer.evaluate(
      (node) =>
        node.getBoundingClientRect().bottom >
        document.querySelector('.consent').getBoundingClientRect().top,
    );
    assert.equal(covered, false);

    // reject is kept: no question on the next page view, and the site gets the stored choice
    await press('reject');
    await bar.waitFor({ state: 'detached' });
    const { v, at, locale, ...rejected } = await stored();
    assert.deepEqual(rejected, { analytics: false, marketing: false });
    assert.deepEqual([v, locale, Number.isNaN(Date.parse(at))], [1, 'en', false]);
    assert.equal(await page.evaluate(() => document.documentElement.style.paddingBottom), '');
    await visit();
    await page.getByText('false/false').waitFor();
    assert.equal(await bar.count(), 0);

    // the footer link opens the settings, Escape keeps the choice and gives the focus back
    await footer.click();
    await bar.locator('[data-consent="save"]').waitFor();
    assert.equal(await bar.evaluate((node) => node === document.activeElement), true);
    await page.keyboard.press('Escape');
    await bar.waitFor({ state: 'detached' });
    assert.equal(await footer.evaluate((node) => node === document.activeElement), true);
    assert.equal((await stored()).at, at);

    // one category on, saved, then withdrawn
    await footer.click();
    const analytics = bar.getByRole('switch', { name: 'Analytics' });
    assert.equal(await analytics.isChecked(), false);
    await analytics.focus();
    await page.keyboard.press('Space');
    await press('save');
    assert.equal(await result.textContent(), 'true/false');
    await footer.click();
    assert.equal(await analytics.isChecked(), true);
    await press('reject');
    assert.equal(await result.textContent(), 'false/false');

    // settings can withdraw consent and remove the configured storage key
    await footer.click();
    await press('withdraw');
    assert.equal(await result.textContent(), 'false/false');
    assert.equal(await stored(), null);

    // a new version asks again; accept allows everything
    await visit(2);
    await press('accept');
    assert.equal(await result.textContent(), 'true/true');
    assert.equal((await stored()).v, 2);

    // Escape on the first question is a reject, from the settings as well
    await fresh();
    await press('settings');
    assert.equal(await analytics.isChecked(), false);
    await page.keyboard.press('Escape');
    await bar.waitFor({ state: 'detached' });
    assert.equal(await result.textContent(), 'false/false');

    // a broken stored value asks again
    await page.evaluate(() => localStorage.setItem('ui-consent', '{'));
    await visit();
    await bar.waitFor();
  });
  vitePreview.stop();
  console.log(
    'PASS Vue/Vite ESM, modular CSS, SSR, types, legacy SFC, lazy Lightbox, UiConsent and useTurns',
  );
} finally {
  for (const stop of servers) stop();
  await browser?.close();
}
