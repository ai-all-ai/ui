// Small flags for the language picker, drawn flat on 84 x 58: `<UiLangPicker :flag="flag" />`. A page loads them only when it
// imports this file. A flag stands for a country, not for a language: leave it out where that matters.
const W = 84;
const H = 58;
const red = '#c8102e';
const blue = '#1f4e9e';
const white = '#ffffff';
const yellow = '#ffc72c';
const green = '#12803c';
const black = '#1d1d1b';
const sky = '#3a87d6';

const bars = (colours: string[], parts = colours.map(() => 1), upright = false) => {
  const whole = parts.reduce((a, b) => a + b, 0);
  let at = 0;
  return colours
    .map((colour, i) => {
      const from = at / whole;
      const size = parts[i]! / whole;
      at += parts[i]!;
      return upright
        ? `<rect x="${from * W}" width="${size * W + 0.5}" height="${H}" fill="${colour}"/>`
        : `<rect y="${from * H}" width="${W}" height="${size * H + 0.5}" fill="${colour}"/>`;
    })
    .join('');
};
const up = (...colours: string[]) => bars(colours, undefined, true);
const ground = (colour: string) => `<rect width="${W}" height="${H}" fill="${colour}"/>`;
const cross = (base: string, outer: string, inner?: string) =>
  `${ground(base)}<path d="M30 0V${H}M0 29H${W}" stroke="${outer}" stroke-width="13"/>${inner ? `<path d="M30 0V${H}M0 29H${W}" stroke="${inner}" stroke-width="6"/>` : ''}`;
const star = (x: number, y: number, r: number, fill: string, turn = 0) =>
  `<path fill="${fill}" d="M${Array.from({ length: 10 }, (_, i) => {
    const angle = ((i * 36 - 90 + turn) * Math.PI) / 180;
    const k = i % 2 ? r * 0.4 : r;
    return `${(x + k * Math.cos(angle)).toFixed(1)} ${(y + k * Math.sin(angle)).toFixed(1)}`;
  }).join('L')}Z"/>`;

const drawings: Record<string, () => string> = {
  bg: () => bars([white, green, red]),
  ca: () => bars([yellow, red, yellow, red, yellow, red, yellow, red, yellow]),
  cs: () => `${bars([white, red])}<path d="M0 0L42 29L0 ${H}Z" fill="${blue}"/>`,
  da: () => cross(red, white),
  de: () => bars([black, red, yellow]),
  el: () =>
    `${bars([sky, white, sky, white, sky, white, sky, white, sky])}<rect width="32" height="32.2" fill="${sky}"/><path d="M16 0V32.2M0 16.1H32" stroke="${white}" stroke-width="6.4"/>`,
  en: () =>
    `${ground(blue)}<path d="M0 0L${W} ${H}M${W} 0L0 ${H}" stroke="${white}" stroke-width="13"/><path d="M0 0L${W} ${H}M${W} 0L0 ${H}" stroke="${red}" stroke-width="5"/><path d="M42 0V${H}M0 29H${W}" stroke="${white}" stroke-width="20"/><path d="M42 0V${H}M0 29H${W}" stroke="${red}" stroke-width="11"/>`,
  es: () => bars([red, yellow, red], [1, 2, 1]),
  et: () => bars([sky, black, white]),
  eu: () =>
    `${ground(red)}<path d="M0 0L${W} ${H}M${W} 0L0 ${H}" stroke="${green}" stroke-width="9"/><path d="M42 0V${H}M0 29H${W}" stroke="${white}" stroke-width="9"/>`,
  fi: () => cross(white, blue),
  fr: () => up(blue, white, red),
  gl: () => `${ground(white)}<path d="M-4 -4L88 62" stroke="${sky}" stroke-width="15"/>`,
  hu: () => bars([red, white, green]),
  it: () => up(green, white, red),
  ja: () => `${ground(white)}<circle cx="42" cy="29" r="16" fill="${red}"/>`,
  lt: () => bars([yellow, green, red]),
  lv: () => bars(['#8a1f2f', white, '#8a1f2f'], [2, 1, 2]),
  nl: () => bars([red, white, blue]),
  no: () => cross(red, white, blue),
  pl: () => bars([white, red]),
  pt: () =>
    `${bars([green, red], [2, 3], true)}<circle cx="34" cy="29" r="11" fill="${yellow}"/><circle cx="34" cy="29" r="6" fill="${red}"/>`,
  ro: () => up(blue, yellow, red),
  ru: () => bars([white, blue, red]),
  sk: () =>
    `${bars([white, blue, red])}<path d="M12 14H38V32Q38 44 25 48Q12 44 12 32Z" fill="${red}" stroke="${white}" stroke-width="3"/><path d="M25 19V41M18 25H32M16 32H34" stroke="${white}" stroke-width="3.5"/>`,
  sv: () => cross(blue, yellow),
  tr: () =>
    `${ground(red)}<circle cx="34" cy="29" r="15" fill="${white}"/><circle cx="38.5" cy="29" r="12" fill="${red}"/>${star(55, 29, 7, white, 90)}`,
  uk: () => bars([sky, yellow]),
  zh: () =>
    `${ground(red)}${star(19, 19, 11, yellow)}${[
      [37, 8],
      [43, 16],
      [43, 26],
      [37, 34],
    ]
      .map(([x, y]) => star(x!, y!, 4, yellow))
      .join('')}`,
};

/** The address of a picture for `<img>`, or nothing for a language without a flag here. */
export function flag(code: string): string | undefined {
  const drawing = drawings[code.toLowerCase().split(/[-_]/)[0]!];
  if (!drawing) return undefined;
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${drawing()}</svg>`)}`;
}
