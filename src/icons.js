// @ts-check
// Small line pictures for the bar and what opens from it. Each is drawn in a square of
// 24, in the color of the text around it.
const SHAPES = {
  money:
    '<circle cx="12" cy="12" r="8.5"/><path d="M14.8 9c-.6-1-1.6-1.4-2.8-1.4-1.6 0-2.7.8-2.7 2.1 0 3 5.6 1.5 5.6 4.5 0 1.4-1.2 2.2-2.9 2.2-1.4 0-2.5-.5-3-1.6M12 5.8v12.4"/>',
  food: '<path d="M4 13h16l-1.8 6H5.8zM6.5 13c.5-4 3-6 5.5-6s5 2 5.5 6"/>',
  cats: '<path d="M5 19V6l4 3h6l4-3v13c-2 1.5-12 1.5-14 0zM9 13.5v.5M15 13.5v.5M10.8 16.5h2.4"/>',
  you: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  staff:
    '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c0-3.5 2.5-5.5 5.5-5.5s5.5 2 5.5 5.5M15.5 6a3 3 0 0 1 0 5.6M17 14c2 .7 3.5 2.5 3.5 5"/>',
  traps: '<path d="M4 7h16v11H4zM8 7v11M12 7v11M16 7v11M9 7V4.5h6V7"/>',
  neighbors: '<path d="M4 11.5 12 5l8 6.5M6 10v9h12v-9M10.5 19v-5h3v5"/>',
  history: '<path d="M6 16.5c1.5-1.5 1.5-3 1.5-6a4.5 4.5 0 0 1 9 0c0 3 0 4.5 1.5 6zM10.5 19.5h3"/>',
  homes:
    '<path d="M12 19C5 14.5 4 11 4.5 9c.8-3 5-3.5 7.5 0 2.5-3.5 6.7-3 7.5 0 .5 2-.5 5.5-7.5 10z"/>',
  city: '<path d="M4 19V9l5-3v13M9 19V11h11v8M12.5 14v.5M16.5 14v.5M3 19h18"/>',
  clean: '<path d="M18 4l-7 8M8 11.5l5 4.5-3 4.5L4 15z"/>',
  watch:
    '<path d="M3 12c3-5 6-6.5 9-6.5s6 1.5 9 6.5c-3 5-6 6.5-9 6.5S6 17 3 12z"/><circle cx="12" cy="12" r="2.5"/>',
  sound:
    '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15 9.2a4 4 0 0 1 0 5.6M17.6 6.6a7.6 7.6 0 0 1 0 10.8"/>',
  muted: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9.5l5 5M20.5 9.5l-5 5"/>',
  talk: '<path d="M4 5.5h16v10h-9l-4 4v-4H4z"/>',
  vet: '<rect x="4" y="7" width="16" height="12" rx="2"/><path d="M9 7V4.5h6V7M12 10v6M9 13h6"/>',
  help: '<path d="M12 4v10M7.5 8.5 12 4l4.5 4.5M7.5 14.5 12 10l4.5 4.5M5 19.5h14"/>',
  guard: '<path d="M18.5 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9 9.5z"/>',
  gone: '<path d="M4 12h13M12.5 7l5 5-5 5M20 5v14"/>',
  alert: '<path d="M12 4.5 21 19.5H3zM12 10v4.5M12 17v.3"/>',
};
/** @typedef {keyof typeof SHAPES} IconName */

/** @param {IconName} name */
export const icon = name =>
  `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${SHAPES[name]}</svg>`;
