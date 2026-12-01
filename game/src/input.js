// Keyboard and mouse input. The game polls this object once a frame, so a key
// pressed this frame moves the drone this frame — no input queue, no lag.

export function createInput(canvas) {
  const input = {
    keys: new Set(),
    mouse: { x: 0, y: 0, down: false, seen: false },
    // One-shot flags the game consumes: set on keydown, cleared after a read.
    pressed: new Set(),
  };

  function logicalPosition(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function onKeyDown(event) {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
      event.preventDefault();
    }
    if (!event.repeat) input.pressed.add(key);
    input.keys.add(key);
  }

  function onKeyUp(event) {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    input.keys.delete(key);
  }

  function onMouseMove(event) {
    const pos = logicalPosition(event.clientX, event.clientY);
    input.mouse.x = pos.x;
    input.mouse.y = pos.y;
    input.mouse.seen = true;
  }

  function onMouseDown(event) {
    const pos = logicalPosition(event.clientX, event.clientY);
    input.mouse.x = pos.x;
    input.mouse.y = pos.y;
    input.mouse.seen = true;
    input.mouse.down = true;
    if (event.button === 0) input.pressed.add('click');
  }

  function onMouseUp() {
    input.mouse.down = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return input;
}

export function isDown(input, ...names) {
  return names.some((name) => input.keys.has(name));
}

// Read and clear a one-shot press (Enter, R, P, M, click).
export function consumePress(input, name) {
  if (input.pressed.has(name)) {
    input.pressed.delete(name);
    return true;
  }
  return false;
}

export function clearPresses(input) {
  input.pressed.clear();
}
