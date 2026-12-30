// @ts-check
// A small drawing of a cat's face in its own coat colors, as SVG text. All
// colors come from the simulator's coat; nothing here is typed by a person.
/** @param {Coat} coat */
export function portrait(coat) {
  const ink = '#2b1d2e',
    stripes = coat.stripe
      ? `<path d="M50 24v15M39 27l3 12M61 27l-3 12M17 58l12 2M83 58l-12 2M19 69l11-1M81 69l-11-1" stroke="${coat.stripe}" stroke-width="4" stroke-linecap="round" fill="none"/>`
      : '',
    patch = coat.patch
      ? `<path d="M50 21C70 20 86 34 85 55c-8 6-20 2-24-8-3-8-10-13-11-26z" fill="${coat.patch}"/>`
      : '',
    white = coat.white
      ? `<path d="${coat.white === 2 ? 'M50 24c5 14 13 22 26 30 6 22-10 35-26 35S18 76 24 54c13-8 21-16 26-30z' : 'M50 46c4 8 11 10 17 16 2 17-7 27-17 27s-19-10-17-27c6-6 13-8 17-16z'}" fill="#f7f2ea"/>`
      : '';
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M17 45 15 10l24 14zM83 45l2-35-24 14z" fill="${coat.base}"/><path d="M22 32l-1-13 11 8zM78 32l1-13-11 8z" fill="#e8a7a0"/><ellipse cx="50" cy="56" rx="36" ry="33" fill="${coat.base}"/>${patch}${stripes}${white}<ellipse cx="35" cy="54" rx="6.5" ry="7.5" fill="#d9c65a"/><ellipse cx="65" cy="54" rx="6.5" ry="7.5" fill="#d9c65a"/><ellipse cx="35" cy="54" rx="2.4" ry="6" fill="${ink}"/><ellipse cx="65" cy="54" rx="2.4" ry="6" fill="${ink}"/><path d="M46 66h8l-4 5z" fill="#d9807a"/><path d="M50 71c-1 5-7 5-9 2M50 71c1 5 7 5 9 2" stroke="${ink}" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
}
