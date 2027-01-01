// Moving around the map: it fills the window, can be dragged, and gets closer
// with the wheel, a pinch, the buttons, or the keys. The map is one element, `map`, inside a
// frame that hides what sticks out. The canvas is only drawn at a new size once
// the zoom has settled, since that repaints the whole street; until then the
// picture is stretched.
const CLOSEST = 3, // times the size at which the map just fills the window
  FARTHEST = 0.8,
  MOST_PIXELS = 3200, // widest canvas; beyond this the picture is stretched for good
  SETTLED_MS = 180,
  ABOVE_BUTTONS = 60, // px between the bottom of the map and of the window at the start
  BELOW_PANELS = 130, // px between the top of the window and what must be seen at the start
  DRAG = 8, // px; a shorter move is a click, since a hand moves a little while it clicks
  SHAPE = 0.65, // height of the map for a width of 1
  // how far the map can be dragged past each edge, so that nothing stays under the panels
  SLACK = { left: 290, top: 110, right: 400, bottom: 100 };

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

// `land` is how much land is painted past the edges, across and down, for a map width of 1: one
// cannot drag past it
export function createMapView(frame, map, repaint, land) {
  let zoom = 1,
    x = 0, // of the map's top left corner in the frame
    y = 0,
    drawnWidth = 0, // of the element before stretching
    settle = 0,
    drag = null;
  const filling = () => Math.max(frame.clientWidth, frame.clientHeight / SHAPE),
    width = () => filling() * zoom;

  function show() {
    const across = width(),
      down = across * SHAPE,
      within = (at, size, room, before, after) =>
        clamp(at, Math.min(before, room - size - after), Math.max(before, room - size - after)),
      besides = Math.floor(land.x * across),
      above = Math.floor(land.y * across);
    x = within(
      x,
      across,
      frame.clientWidth,
      Math.min(SLACK.left, besides),
      Math.min(SLACK.right, besides),
    );
    y = within(
      y,
      down,
      frame.clientHeight,
      Math.min(SLACK.top, above),
      Math.min(SLACK.bottom, above),
    );
    map.style.transform = `translate(${x}px, ${y}px) scale(${across / drawnWidth})`;
  }
  function draw() {
    const wanted = Math.round(Math.min(width(), MOST_PIXELS / Math.min(2, devicePixelRatio || 1)));
    if (wanted !== drawnWidth) {
      drawnWidth = wanted;
      map.style.width = `${drawnWidth}px`;
      repaint();
    }
    show();
  }
  function zoomTo(next, atX = frame.clientWidth / 2, atY = frame.clientHeight / 2) {
    const before = width();
    zoom = clamp(next, FARTHEST, CLOSEST);
    const grown = width() / before; // the spot under the pointer stays there
    x = atX - (atX - x) * grown;
    y = atY - (atY - y) * grown;
    show();
    clearTimeout(settle);
    settle = setTimeout(draw, SETTLED_MS);
  }
  // `inView` is how far down the map something is that must be seen, from 0 to 1
  function center(inView = 1) {
    zoom = 1;
    x = (frame.clientWidth - width()) / 2;
    // when it does not all fit, the lower part is shown, or more of the upper part if needed
    y = Math.max(
      frame.clientHeight - ABOVE_BUTTONS - width() * SHAPE,
      BELOW_PANELS - inView * width() * SHAPE,
    );
    draw();
  }

  frame.addEventListener(
    'wheel',
    event => {
      event.preventDefault();
      const box = frame.getBoundingClientRect();
      zoomTo(
        zoom * Math.exp(-event.deltaY * (event.ctrlKey ? 0.01 : 0.0015)),
        event.clientX - box.left,
        event.clientY - box.top,
      );
    },
    { passive: false },
  );
  frame.addEventListener('pointerdown', event => {
    if (event.button || event.target.closest('button')) return;
    drag = {
      fromX: event.clientX - x,
      fromY: event.clientY - y,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
    };
  });
  addEventListener('pointermove', event => {
    if (!drag) return;
    drag.moved ||= Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > DRAG;
    if (!drag.moved) return;
    frame.classList.add('dragging');
    x = event.clientX - drag.fromX;
    y = event.clientY - drag.fromY;
    show();
  });
  const stop = () => {
    // the click that ends a drag comes after this
    if (drag?.moved) setTimeout(() => (drag = null));
    else drag = null;
    frame.classList.remove('dragging');
  };
  addEventListener('pointerup', stop);
  addEventListener('pointercancel', stop);
  new ResizeObserver(draw).observe(frame);
  center();

  return {
    center,
    wasDragged: () => Boolean(drag?.moved),
    zoomBy: times => zoomTo(zoom * times),
    move(right, down) {
      x -= right;
      y -= down;
      show();
    },
  };
}
