import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import cp from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CLI = path.join(ROOT, 'bin', 'ui.js');

test('@ai.all/ui list returns available components', () => {
  const r = cp.spawnSync(process.execPath, [CLI, 'list'], { encoding: 'utf8' });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Available @ai\.all\/ui components/);
  assert.match(r.stdout, /UiButton/);
  assert.match(r.stdout, /UiModal/);
});

test('@ai.all/ui init scaffolds theme-base.css, pages/ui.vue and aiall-pack.json', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-init-'));
  fs.mkdirSync(path.join(tmp, '.ai'), { recursive: true });
  fs.writeFileSync(
    path.join(tmp, '.ai', 'aiall.json'),
    JSON.stringify({ schemaVersion: 1, packs: ['aiall-core'] }),
  );

  const r = cp.spawnSync(process.execPath, [CLI, 'init'], { cwd: tmp, encoding: 'utf8' });
  assert.equal(r.status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'app', 'assets', 'css', 'theme-base.css')));
  assert.ok(fs.existsSync(path.join(tmp, 'app', 'assets', 'css', 'base.css')));
  const main = fs.readFileSync(path.join(tmp, 'app', 'assets', 'css', 'main.css'), 'utf8');
  assert.match(main, /@import '\.\/theme-base\.css';\n@import '\.\/base\.css';/);
  assert.ok(fs.existsSync(path.join(tmp, 'app', 'pages', 'ui.vue')));
  assert.ok(fs.existsSync(path.join(tmp, 'ui', 'aiall-pack.json')));

  const cfg = JSON.parse(fs.readFileSync(path.join(tmp, '.ai', 'aiall.json'), 'utf8'));
  assert.ok(cfg.packs.includes('ui/aiall-pack.json'));

  // aiall check follows every doc link of the pack: each must exist in the project
  const pack = JSON.parse(fs.readFileSync(path.join(tmp, 'ui', 'aiall-pack.json'), 'utf8'));
  for (const d of pack.directives)
    assert.ok(fs.existsSync(path.join(tmp, d.doc)), `${d.doc} exists`);
  assert.match(
    fs.readFileSync(path.join(ROOT, 'ALL.md'), 'utf8'),
    /node_modules\/@ai\.all\/ui\/docs\/GALLERY\.md/,
  );

  fs.rmSync(tmp, { recursive: true, force: true });
});

test('@ai.all/ui add copies component to app/components/ui/', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-add-'));
  const r = cp.spawnSync(process.execPath, [CLI, 'add', 'UiButton'], {
    cwd: tmp,
    encoding: 'utf8',
  });
  assert.equal(r.status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'app', 'components', 'ui', 'UiButton.vue')));
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('@ai.all/ui check validates quality gates', () => {
  const r = cp.spawnSync(process.execPath, [CLI, 'check', '--strict'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Token Contract: Base/);
  assert.match(r.stdout, /Known Tokens: Every/);
  assert.match(r.stdout, /Token Discipline: Clean/);
  assert.match(r.stdout, /Modifier Architecture: Clean/);
  assert.match(r.stdout, /Component Anatomy: Clean/);
  assert.match(r.stdout, /All @ai\.all\/ui quality gates passed/);
});

test('@ai.all/ui --version prints package version', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const r = cp.spawnSync(process.execPath, [CLI, '--version'], { encoding: 'utf8' });
  assert.equal(r.status, 0);
  assert.equal(r.stdout.trim(), pkg.version);
});

test('@ai.all/ui exports the paths a parent package resolves', () => {
  for (const spec of [
    '@ai.all/ui/bin/ui.js',
    '@ai.all/ui/aiall-pack.json',
    '@ai.all/ui/templates/ui.vue',
    '@ai.all/ui/tokens/theme-base.css',
    '@ai.all/ui/components/ui/UiButton.vue',
  ]) {
    // createRequire, not import.meta.resolve: Node 18 needs a flag for the latter
    assert.ok(fs.existsSync(createRequire(import.meta.url).resolve(spec)), spec);
  }
});

test('@ai.all/ui check fails on a token the theme does not declare', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-tokens-'));
  const dir = path.join(tmp, 'app', 'components', 'ui');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, 'UiBox.vue'),
    '<script setup lang="ts"></script>\n<template><div class="box" :style="{ \'--box-w\': \'1px\' }" /></template>\n<style scoped>\n.box { --box-gap: 1rem; gap: var(--box-gap); color: var(--color-ink); background: var(--color-forest); border-color: var(--color-unset, currentColor); width: var(--box-w); }\n</style>\n',
  );
  const r = cp.spawnSync(process.execPath, [CLI, 'check', '--strict'], {
    cwd: tmp,
    encoding: 'utf8',
  });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /Unknown token "--color-forest"/);
  assert.doesNotMatch(r.stdout, /--box-gap|--box-w|--color-ink"|--color-unset/);
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('@ai.all/ui check recognizes tokens declared by the project theme', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-theme-tokens-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const cssDir = path.join(tmp, 'app', 'assets', 'css');
  const componentDir = path.join(tmp, 'app', 'components', 'ui');
  fs.mkdirSync(cssDir, { recursive: true });
  fs.mkdirSync(componentDir, { recursive: true });
  fs.writeFileSync(
    path.join(cssDir, 'theme.css'),
    ':root { --color-forest: #123456; --white-rgb: 255, 255, 255; }\n',
  );
  fs.writeFileSync(
    path.join(componentDir, 'UiBox.vue'),
    '<script setup lang="ts"></script>\n<template><div class="box" /></template>\n<style scoped>\n.box { color: var(--color-forest); background: rgb(var(--white-rgb)); }\n</style>\n',
  );

  const r = cp.spawnSync(process.execPath, [CLI, 'check', '--strict'], {
    cwd: tmp,
    encoding: 'utf8',
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /Known Tokens: Every/);
  assert.match(r.stdout, /Token Discipline: Clean/);
});

test('@ai.all/ui check still rejects literal rgb colors', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-rgb-colors-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const dir = path.join(tmp, 'app', 'components', 'ui');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, 'UiBox.vue'),
    '<script setup lang="ts"></script>\n<template><div class="box" /></template>\n<style scoped>\n.box { color: rgb(1, 2, 3); }\n</style>\n',
  );

  const r = cp.spawnSync(process.execPath, [CLI, 'check', '--strict'], {
    cwd: tmp,
    encoding: 'utf8',
  });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /Token Discipline: 1 raw color violation/);
});

test('@ai.all/ui check reads every style block and requires TypeScript in script setup', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-anatomy-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const dir = path.join(tmp, 'app', 'components', 'ui');
  fs.mkdirSync(dir, { recursive: true });
  const check = (script, style) => {
    fs.writeFileSync(
      path.join(dir, 'UiBox.vue'),
      `${script}</script>\n<template><div class="box" /></template>\n<style scoped>\n.box { color: var(--color-ink); }\n</style>\n<style>\n${style}\n</style>\n`,
    );
    return cp.spawnSync(process.execPath, [CLI, 'check', '--strict'], {
      cwd: tmp,
      encoding: 'utf8',
    });
  };
  const good = '<script lang="ts">export type A = 1;</script>\n<script setup lang="ts">';
  assert.equal(check(good, '/* not #123456 !important */').status, 0);
  assert.match(check(good, '.box { color: #123456; }').stdout, /Raw color "#123456"/);
  assert.match(check(good, '.box { color: inherit !important; }').stdout, /Do not use !important/);
  assert.match(check('<script setup>', '').stdout, /Script must use/);
  assert.match(check('<script lang="ts">', '').stdout, /Script must use/);
});

test('@ai.all/ui fails on an unknown command and explains the known ones', () => {
  const run = (...args) => cp.spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8' });
  assert.equal(run('chek').status, 1);
  assert.match(run('chek').stderr, /Unknown command: chek/);
  assert.equal(run('--help').status, 0);
  assert.equal(run().status, 0);
});

test('the version is the same in package.json and aiall-pack.json, and the changelog has it', () => {
  const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
  const { version } = JSON.parse(read('package.json'));
  assert.equal(JSON.parse(read('aiall-pack.json')).version, version);
  assert.ok(read('CHANGELOG.md').includes(`## [${version}]`));
});

test('@ai.all/ui components import nothing from a project', () => {
  for (const f of fs.readdirSync(path.join(ROOT, 'components', 'ui'))) {
    const text = fs.readFileSync(path.join(ROOT, 'components', 'ui', f), 'utf8');
    assert.doesNotMatch(text, /from ['"]~~?\//, `${f} imports from the host project`);
  }
});

test('init and rollback preserve project changes', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-rollback-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const run = (...args) =>
    cp.spawnSync(process.execPath, [CLI, ...args], { cwd: tmp, encoding: 'utf8' });
  assert.equal(run('init', '--dry-run').status, 0);
  assert.deepEqual(fs.readdirSync(tmp), []);
  assert.equal(run('init').status, 0);

  const manifest = path.join(tmp, 'ui', '.manifest.json');
  const before = fs.readFileSync(manifest, 'utf8');
  const tokens = path.join(tmp, 'app', 'assets', 'css', 'theme-base.css');
  const original = fs.readFileSync(tokens, 'utf8');
  fs.writeFileSync(tokens, ':root { --color-brand: rebeccapurple; }\n');
  const update = run('update');
  assert.equal(update.status, 0, update.stderr);
  assert.match(update.stdout, /Preserve app\/assets\/css\/theme-base.css/);
  assert.equal(fs.readFileSync(manifest, 'utf8'), before);
  const refused = run('rollback');
  assert.equal(refused.status, 1);
  assert.match(refused.stderr, /would overwrite changes/);
  assert.match(fs.readFileSync(tokens, 'utf8'), /rebeccapurple/);

  fs.writeFileSync(tokens, original);
  assert.equal(run('rollback').status, 0);
  assert.ok(!fs.existsSync(manifest));
  assert.ok(!fs.existsSync(tokens));
});

test('a new project loads the ui styles as one file; an existing one keeps its style order', (t) => {
  const classic = "export { default } from '@ai.all/ui/nuxt';\n";
  const site = () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-styles-'));
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    const run = (...args) =>
      assert.equal(cp.spawnSync(process.execPath, [CLI, ...args], { cwd: tmp }).status, 0);
    const file = path.join(tmp, 'modules/aiall-ui.mjs');
    return { tmp, run, file, module: () => fs.readFileSync(file, 'utf8') };
  };
  const fresh = site();
  fresh.run('init');
  const created = fresh.module();
  assert.match(created, /css: 'bundle', \.\.\.nuxt\.options\.aiallUi/);
  fresh.run('update');
  assert.equal(fresh.module(), created);

  const existing = site();
  fs.mkdirSync(path.dirname(existing.file));
  fs.writeFileSync(existing.file, classic);
  existing.run('init');
  existing.run('update');
  assert.equal(existing.module(), classic);

  const configured = site();
  fs.writeFileSync(
    path.join(configured.tmp, 'nuxt.config.ts'),
    "export default defineNuxtConfig({ modules: ['@ai.all/ui/nuxt'] });\n",
  );
  configured.run('init');
  assert.equal(configured.module(), classic);
});

test('add does not overwrite a local override', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-add-local-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const dir = path.join(tmp, 'app', 'components', 'ui');
  fs.mkdirSync(dir, { recursive: true });
  const component = path.join(dir, 'UiButton.vue');
  const custom = '<template><button>Local button</button></template>\n';
  fs.writeFileSync(component, custom);
  const result = cp.spawnSync(process.execPath, [CLI, 'add', 'UiButton'], {
    cwd: tmp,
    encoding: 'utf8',
  });
  assert.equal(result.status, 0);
  assert.equal(fs.readFileSync(component, 'utf8'), custom);
});

test('@ai.all/ui check and the DS7 colour gate agree: no raw colour, except as a fallback of a token', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-colours-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const dir = path.join(tmp, 'app', 'components', 'ui');
  fs.mkdirSync(dir, { recursive: true });
  const issues = (css) => {
    fs.writeFileSync(
      path.join(dir, 'UiBox.vue'),
      `<script setup lang="ts"></script>\n<template><div class="box" /></template>\n<style scoped>\n.box { ${css} }\n</style>\n`,
    );
    const { stdout } = cp.spawnSync(process.execPath, [CLI, 'check'], {
      cwd: tmp,
      encoding: 'utf8',
    });
    return [...stdout.matchAll(/Raw color "([^"]+)"/g)].map((m) => m[1]);
  };
  assert.deepEqual(issues('color: #000; fill: #FFF;'), ['#000', '#FFF']);
  assert.deepEqual(issues('border: 1px solid var(--color-line, #ddd);'), []);
  assert.deepEqual(issues('color: var(--a, var(--b, rgb(1, 2, 3)));'), []);
  assert.deepEqual(issues('background: rgb(var(--brand-rgb) / 50%);'), []);
  assert.deepEqual(issues('border: var(--w, 1px) solid #ddd;'), ['#ddd']);
});

test('@ai.all/ui add points a composed component at the package', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-add-composed-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const r = cp.spawnSync(process.execPath, [CLI, 'add', 'UiConsent'], { cwd: tmp });
  assert.equal(r.status, 0);
  const text = fs.readFileSync(path.join(tmp, 'app/components/ui/UiConsent.vue'), 'utf8');
  assert.match(text, /import UiButton from '@ai\.all\/ui\/styled\/UiButton'/);
  assert.doesNotMatch(text, /from '\.\//);
});
