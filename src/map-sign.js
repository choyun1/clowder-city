// @ts-check
// The white signs that point at something on the map. All are the same size, a bit smaller
// than a food bowl, which is about 17 map px across, and keep that size beside it at every zoom.

const WIDE = 14, // map px across
  DRAWN_WIDE = 32, // of the sign below, with its outline
  MIDDLE = -17.5; // of the space for the picture, above the tip
export const SIGN_SCALE = WIDE / DRAWN_WIDE;

const escapeQuotes = (/** @type {string} */ text) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/**
 * @param {Point} tip what it points at
 * @param {string} picture about 22 px across, with its middle at 0, 0
 * @param {string} [moves] for a sign that swells and shrinks: a name of its own, which decides
 *   its rhythm (swell.js). Without one it keeps still.
 */
export const mapSign = ([x, y], picture, moves) =>
  `<g transform="translate(${x} ${y}) scale(${SIGN_SCALE})"><g class="mapSign"${moves ? ` data-swell="${escapeQuotes(moves)}"` : ''}><path d="M0 0l-4-5h-6a5 5 0 0 1-5-5v-15a5 5 0 0 1 5-5h20a5 5 0 0 1 5 5v15a5 5 0 0 1-5 5h-6z" fill="#fff" stroke="var(--plum)" stroke-width="2"/><g transform="translate(0 ${MIDDLE})" fill="var(--plum)">${picture}</g></g></g>`;
