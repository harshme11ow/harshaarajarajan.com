import { useEffect, useRef, useState } from "react";

const COLUMNS = 48;
const ROWS = 42;
const CELL_WIDTH = 0.09;
const CELL_HEIGHT = 0.156;
const START_YAW = -0.43;
const VIEW_PITCH = 0.45;
const DISPLAY = [
  " .:|        [=] ",
  "                ",
  "     +----+     ",
  "     |\\  /|     ",
  "     | \\/ |     ",
  "     +----+     ",
  "                ",
  "  ___      ___  ",
];
const KEYS = ["123", "456", "789", "*0#"];
const KEY_FIRST_Y = 0.18;
const KEY_ROW_GAP = 0.35;
const KEY_COLUMN_GAP = 0.59;

// Model the lid and keypad as separate angled shells joined by a hinge.
const parts = [
  { kind: "lid", centerY: 1.5, centerZ: -0.24, tilt: -0.16, size: [1.15, 1.44, 0.17] },
  { kind: "keys", centerY: -1.09, centerZ: 0.83, tilt: -0.64, size: [1.15, 1.33, 0.19] },
  { kind: "hinge", centerY: 0, centerZ: 0.04, tilt: 0, size: [1.17, 0.19, 0.24] },
].map(part => ({ ...part, cos: Math.cos(part.tilt), sin: Math.sin(part.tilt) }));
const keypad = parts.find(part => part.kind === "keys");

// Intersect a view ray with a shell in its local coordinates.
function intersectShell(origin, direction, size) {
  let entry = -Infinity;
  let exit = Infinity;
  let face = 0;

  for (let axis = 0; axis < 3; axis++) {
    const extent = size[axis];
    const speed = direction[axis];
    if (Math.abs(speed) < 1e-6) {
      if (Math.abs(origin[axis]) > extent) return;
      continue;
    }

    const a = (-extent - origin[axis]) / speed;
    const b = (extent - origin[axis]) / speed;
    entry = Math.max(entry, Math.min(a, b));
    const far = Math.max(a, b);
    if (far < exit) {
      exit = far;
      face = axis;
    }
    if (entry > exit) return;
  }

  return { depth: exit, face };
}

function textureGlyph(texture, x, y, halfWidth, height) {
  const row = Math.floor((0.5 - y / height) * texture.length);
  const column = Math.floor((0.5 + x / (2 * halfWidth)) * texture[0].length);
  return texture[row]?.[column] ?? " ";
}

function keypadGlyph(x, y) {
  if (y > 0.41) {
    const aroundPad = Math.hypot(x / 0.32, (y - 0.75) / 0.27);
    if (aroundPad <= 1) return aroundPad < 0.35 ? "O" : aroundPad > 0.67 ? "+" : ".";
    return Math.abs(Math.abs(x) - 0.67) < 0.2 && Math.abs(y - 0.75) < 0.09 ? "=" : " ";
  }

  const row = Math.round((KEY_FIRST_Y - y) / KEY_ROW_GAP);
  if (row < 0 || row >= KEYS.length) return " ";
  const column = Math.round(x / KEY_COLUMN_GAP);
  const dx = x - column * KEY_COLUMN_GAP;
  const dy = y - (KEY_FIRST_Y - row * KEY_ROW_GAP);
  if (Math.abs(column) > 1 || Math.abs(dx) > 0.24 || Math.abs(dy) > 0.135) return " ";
  if (dx < -0.16) return "[";
  if (dx > 0.16) return "]";
  return dy < -0.06 ? "_" : ".";
}

function shellGlyph(part, face, x, y, z) {
  if (part.kind === "hinge") return Math.abs(x) > 0.87 ? "#" : "=";
  if (face === 0) return Math.abs(z) > 0.1 ? "|" : ":";
  if (face === 1) return Math.abs(z) > 0.09 ? "=" : "-";
  if (Math.abs(x) > 1.02 || Math.abs(y) > part.size[1] - 0.13) return "#";
  if (z < 0) return ".";

  if (part.kind === "keys") return keypadGlyph(x, y);
  if (y > 0.95) return Math.abs(x) < 0.43 && y < 1.18 ? "=" : " ";
  if (y > 0.81 || y < -1.03 || Math.abs(x) > 0.91) return " ";
  if (y > 0.69 || y < -0.91 || Math.abs(x) > 0.80) return ":";

  return textureGlyph(DISPLAY, x, y + 0.11, 0.81, 1.59);
}

function tracePhone(x, y, z, rays) {
  let nearest = -Infinity;
  let glyph = " ";

  for (const { part, direction } of rays) {
    const offsetY = y - part.centerY;
    const offsetZ = z - part.centerZ;
    const origin = [
      x,
      offsetY * part.cos + offsetZ * part.sin,
      offsetZ * part.cos - offsetY * part.sin,
    ];
    const hit = intersectShell(origin, direction, part.size);
    if (!hit || hit.depth <= nearest) continue;

    nearest = hit.depth;
    const [localX, localY, localZ] = origin.map((coordinate, axis) => coordinate + nearest * direction[axis]);
    glyph = shellGlyph(part, hit.face, localX, localY, localZ);
  }

  return glyph;
}

function renderPhone(yaw) {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(VIEW_PITCH);
  const sp = Math.sin(VIEW_PITCH);
  const rays = parts.map(part => ({
    part,
    direction: [-cp * sy, sp * part.cos + cp * cy * part.sin, cp * cy * part.cos - sp * part.sin],
  }));
  const rows = [];

  for (let row = 0; row < ROWS; row++) {
    const glyphs = [];
    const up = (ROWS / 2 - row - 0.5) * CELL_HEIGHT;
    for (let column = 0; column < COLUMNS; column++) {
      const right = (column - COLUMNS / 2 + 0.5) * CELL_WIDTH;
      glyphs.push(tracePhone(
        right * cy + up * sp * sy,
        up * cp,
        right * sy - up * sp * cy,
        rays,
      ));
    }
    rows.push(glyphs);
  }

  // Project each key legend once so it stays legible as the shell turns.
  KEYS.forEach((labels, keyRow) => {
    const y = KEY_FIRST_Y - keyRow * KEY_ROW_GAP;
    const z = keypad.size[2];
    const worldY = keypad.centerY + y * keypad.cos - z * keypad.sin;
    const worldZ = keypad.centerZ + y * keypad.sin + z * keypad.cos;
    Array.from(labels).forEach((label, keyColumn) => {
      const x = (keyColumn - 1) * KEY_COLUMN_GAP;
      const right = x * cy + worldZ * sy;
      const up = worldY * cp + (x * sy - worldZ * cy) * sp;
      const row = Math.floor(ROWS / 2 - up / CELL_HEIGHT);
      const column = Math.floor(COLUMNS / 2 + right / CELL_WIDTH);
      rows[row][column] = label;
    });
  });

  return rows.map(row => row.join("")).join("\n");
}

const LIGHT_PATHS = [
  { mark: "/", cells: [[10, 40], [9, 42], [8, 44], [7, 46]] },
  { mark: "\\", cells: [[14, 9], [13, 7], [12, 5], [11, 3]] },
  { mark: "-", cells: [[15, 39], [15, 40], [15, 41], [15, 42], [15, 43], [15, 44]] },
  { mark: "-", cells: [[17, 8], [17, 7], [17, 6], [17, 5], [17, 4], [17, 3]] },
  { mark: "\\", cells: [[23, 37], [24, 39], [25, 41], [26, 43]] },
];

function renderLightRays(phase) {
  const rows = Array.from({ length: ROWS }, () => Array(COLUMNS).fill(" "));
  const cycle = (phase / (2 * Math.PI)) * 4;

  LIGHT_PATHS.forEach(({ mark, cells }, index) => {
    const progress = (cycle + index * 0.19) % 1;
    const head = Math.floor(progress * (cells.length + 2));

    cells.forEach(([row, column], step) => {
      const distance = head - step;
      if (distance === 0 || distance === 1) rows[row][column] = mark;
      if (distance === 2) rows[row][column] = ".";
    });
  });

  return rows.map(row => row.join("")).join("\n");
}

export default function PhoneScene() {
  const [phase, setPhase] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const tilt = useRef({ x: 0, y: 0 });
  const motionEnabled = !paused && !reducedMotion;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion) return;

    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setPhase(current => (current + 0.046) % (2 * Math.PI));
    }, 75);

    return () => window.clearInterval(timer);
  }, [paused, reducedMotion]);

  function setTilt(surface, x, y) {
    const next = { x: Math.max(-9, Math.min(9, x)), y: Math.max(-12, Math.min(12, y)) };
    tilt.current = next;
    surface.style.setProperty("--phone-tilt-x", next.x + "deg");
    surface.style.setProperty("--phone-tilt-y", next.y + "deg");
  }

  function followPointer(event) {
    if (!motionEnabled || event.pointerType === "touch") return;
    const surface = event.currentTarget;
    const { left, top, width, height } = surface.getBoundingClientRect();
    const x = (event.clientX - left) / Math.max(1, width);
    const y = (event.clientY - top) / Math.max(1, height);
    setTilt(surface, (0.5 - y) * 18, (x - 0.5) * 24);
  }

  function tiltByKey(event) {
    if (!motionEnabled) return;
    const offsets = { ArrowUp: [3, 0], ArrowDown: [-3, 0], ArrowLeft: [0, -4], ArrowRight: [0, 4] };
    const offset = offsets[event.key];
    if (!offset && event.key !== "Home") return;
    event.preventDefault();
    const { x, y } = tilt.current;
    setTilt(event.currentTarget, offset ? x + offset[0] : 0, offset ? y + offset[1] : 0);
  }

  return (
    <figure className="phone-scene" data-paused={paused || undefined}>
      <div className="phone-tilt-surface" role="group" tabIndex={motionEnabled ? 0 : undefined}
        aria-label={motionEnabled ? "Use the arrow keys to tilt the phone. Press Home to center it." : "Flip phone preview"}
        onPointerMove={followPointer} onPointerLeave={event => setTilt(event.currentTarget, 0, 0)}
        onKeyDown={tiltByKey} onBlur={event => setTilt(event.currentTarget, 0, 0)}>
        <div className="phone-render">
          <pre className="phone-ascii" role="img" aria-label="ASCII illustration of an open flip phone">{renderPhone(START_YAW + 0.18 * Math.sin(phase))}</pre>
          <pre className="phone-rays" aria-hidden="true">{renderLightRays(phase)}</pre>
        </div>
      </div>
      {!reducedMotion && (
        <button className="phone-motion" type="button" onClick={() => setPaused(value => !value)}>
          {paused ? "Resume motion" : "Pause motion"}
        </button>
      )}
    </figure>
  );
}
