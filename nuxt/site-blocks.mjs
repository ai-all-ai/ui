// The site's own components for the Brandbook: what /ui says about them is read from their files.
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { relative, sep } from 'node:path';

/** Splits the body of a type literal into its members; brackets, strings and comments inside do not count. */
function members(body) {
  const found = [''];
  let depth = 0;
  for (const [token] of body
    .replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '')
    .matchAll(/'[^'\n]*'|"[^"\n]*"|=>|[\s\S]/g)) {
    if (/^[([{<]$/.test(token)) depth += 1;
    if (/^[)\]}>]$/.test(token)) depth -= 1;
    if (!depth && /^[;,\n]$/.test(token)) found.push('');
    else found[found.length - 1] += token;
  }
  return found;
}

/** Description: the comment the file or its script starts with. Props: from `defineProps<{ … }>()` written in place. */
export function describeBlock(source) {
  const script = source.match(/<script[^>]*>([\s\S]*?)<\/script>/)?.[1] ?? '';
  const code = script.replace(/^(?:\s*import\s[\s\S]*?from\s*['"][^'"]+['"];?)+/, '');
  const comment =
    source.match(/^\s*<!--([\s\S]*?)-->/)?.[1] ??
    script.match(/^\s*\/\*\*?([\s\S]*?)\*\//)?.[1] ??
    code.match(/^\s*\/\*\*?([\s\S]*?)\*\//)?.[1] ??
    (script.match(/^\s*((?:\/\/[^\n]*\n\s*)+)/) ?? code.match(/^\s*((?:\/\/[^\n]*\n\s*)+)/))?.[1] ??
    '';
  const description = comment
    .replace(/^\s*(?:\/\/|\*)\s?/gm, '')
    .replace(/\s+/g, ' ')
    .trim();

  const props = [];
  const start = script.search(/defineProps\s*<\s*\{/);
  if (start >= 0) {
    const open = script.indexOf('{', start);
    let depth = 0;
    let end = open;
    for (; end < script.length; end++) {
      if (script[end] === '{') depth += 1;
      if (script[end] === '}' && --depth === 0) break;
    }
    for (const member of members(script.slice(open + 1, end))) {
      const [, name, optional] = member.match(/^\s*['"]?([\w-]+)['"]?\s*(\?)?\s*:/) ?? [];
      if (name) props.push({ name, required: !optional });
    }
  }
  return { description, props };
}

const real = (path) => (existsSync(path) ? realpathSync(path) : path);

/** Components from the site's own folders (layers included), without the package and other node modules. */
export function siteBlocks(components, roots, packageRoot) {
  const inside = (path, root) => path === root || path.startsWith(root + sep);
  const own = ['components', 'dist', 'nuxt', 'gallery'].map((dir) => real(packageRoot) + sep + dir);
  const names = new Set();
  return components
    .flatMap(({ pascalName: name, filePath }) => {
      if (!filePath?.endsWith('.vue') || !existsSync(filePath) || names.has(name)) return [];
      const file = real(filePath);
      const root = roots.map(real).find((dir) => inside(file, dir));
      if (
        !root ||
        file.includes(`${sep}node_modules${sep}`) ||
        own.some((dir) => inside(file, dir))
      )
        return [];
      names.add(name);
      return [
        {
          name,
          file: relative(root, file).split(sep).join('/'),
          path: filePath,
          ...describeBlock(readFileSync(file, 'utf8')),
        },
      ];
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** The module the Brandbook reads: each block is loaded only when someone asks to see it. */
export const siteBlocksModule = (blocks) =>
  `export default [\n${blocks
    .map(
      ({ path, ...block }) =>
        `  { ...${JSON.stringify(block)}, load: () => import(${JSON.stringify(path)}) },\n`,
    )
    .join('')}];\n`;
