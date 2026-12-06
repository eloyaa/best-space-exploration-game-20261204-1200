// Keyboard and mouse input. Arrows/WASD thrust and turn, E scans,
// F refuels at a station, P pauses, M mutes, R restarts, Enter starts.
// Holding the mouse button steers the ship toward the pointer.
export function newInput() {
  return {
    keys: new Set(),
    mouse: { down: false, x: 0, y: 0 },
    pressed: new Set(), // keys pressed since the last frame was consumed
  };
}

export function bindInput(input, canvas, onKey) {
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (!e.repeat) {
      input.keys.add(e.code);
      input.pressed.add(e.code);
      if (onKey) onKey(e.code);
    }
  });
  window.addEventListener('keyup', (e) => input.keys.delete(e.code));
  window.addEventListener('blur', () => input.keys.clear());

  canvas.addEventListener('mousedown', (e) => {
    input.mouse.down = true;
    input.mouse.x = e.clientX;
    input.mouse.y = e.clientY;
  });
  window.addEventListener('mousemove', (e) => {
    input.mouse.x = e.clientX;
    input.mouse.y = e.clientY;
  });
  window.addEventListener('mouseup', () => {
    input.mouse.down = false;
  });
}

// Convert a client-space mouse point to world coordinates through the camera.
export function mouseWorld(input, camera, scale) {
  return {
    x: camera.x + (input.mouse.x - window.innerWidth / 2) / scale,
    y: camera.y + (input.mouse.y - window.innerHeight / 2) / scale,
  };
}
