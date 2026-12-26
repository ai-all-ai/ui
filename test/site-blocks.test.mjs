import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describeBlock, siteBlocks, siteBlocksModule } from '../nuxt/site-blocks.mjs';

test('a site block is described by its first comment and its own props', () => {
  assert.deepEqual(
    describeBlock(`<!-- One plan
  with its price. -->
<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string; // shown first, always
    items: { name: string; price?: number }[];
    'on-pick'?: (id: string, at: number) => void;
    kind?: 'a;b' | 'c';
  }>(),
  {},
);
</script>`),
    {
      description: 'One plan with its price.',
      props: [
        { name: 'title', required: true },
        { name: 'items', required: true },
        { name: 'on-pick', required: false },
        { name: 'kind', required: false },
      ],
    },
  );
  const after = `<script setup lang="ts">
import { ref } from 'vue';
import type { Plan } from '~/data';
/** Hero: the first screen. */
const open = ref(false);
// not this one
</script>`;
  assert.deepEqual(describeBlock(after), { description: 'Hero: the first screen.', props: [] });
  assert.equal(
    describeBlock('<script setup>\n// Two lines\n// of text.\nlet a;\n</script>').description,
    'Two lines of text.',
  );
  assert.deepEqual(describeBlock('<template><p>Plain</p></template>'), {
    description: '',
    props: [],
  });
});

test('the site list has the files of the site and leaves out packages', (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-blocks-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const file = (name, text = '<template><p /></template>') => {
    const target = path.join(root, name);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, text);
    return target;
  };
  const kit = path.join(root, 'node_modules/@ai.all/ui');
  const components = [
    { pascalName: 'PlanCard', filePath: file('app/components/PlanCard.vue') },
    { pascalName: 'HeroBlock', filePath: file('app/components/HeroBlock.vue', '<!-- "Hi" -->') },
    { pascalName: 'HeroBlock', filePath: file('layer/components/HeroBlock.vue') },
    {
      pascalName: 'UiButton',
      filePath: file('node_modules/@ai.all/ui/components/ui/UiButton.vue'),
    },
    { pascalName: 'NuxtLink', filePath: 'nuxt/dist/app/components/nuxt-link' },
  ];
  const blocks = siteBlocks(components, [root], kit);
  assert.deepEqual(
    blocks.map(({ name, file }) => [name, file]),
    [
      ['HeroBlock', 'app/components/HeroBlock.vue'],
      ['PlanCard', 'app/components/PlanCard.vue'],
    ],
  );
  const code = siteBlocksModule(blocks);
  assert.match(code, /"description":"\\"Hi\\""/);
  assert.match(code, /load: \(\) => import\(".*PlanCard\.vue"\)/);
});
