import { intersectShell, textureGlyph } from "./asciiProjection.js";

const COLUMNS = 30;
const ROWS = 36;
const HALF_SIZE = [1.08, 2.22, 0.16];
const CELL_WIDTH = 0.082;
const CELL_HEIGHT = 0.145;
const VIEW_PITCH = 0.27;
const STATUS_BAR = [" .:|             [==] "];
const CALL_CONTROLS = ["(x)      (+)", "            "];

export const CALLER_YAW = -0.4;
export const RECEIVER_YAW = 0.4;

function smartphoneGlyph(face, x, y, z) {
  const fromSide = HALF_SIZE[0] - Math.abs(x);
  const fromEnd = HALF_SIZE[1] - Math.abs(y);
  if (fromSide + fromEnd < 0.14) return " ";

  if (face === 0) {
    const overButton = (y > 0.48 && y < 0.77) || (y > 0.9 && y < 1.12);
    if (overButton && Math.abs(z) < 0.08) return "=";
    return Math.abs(z) > 0.095 ? "|" : ":";
  }
  if (face === 1) return Math.abs(z) > 0.11 ? "=" : "-";
  if (fromSide < 0.12 || fromEnd < 0.1) return "#";
  if (fromSide < 0.19) return ":";

  if (y > 1.85) {
    if (Math.abs(x + 0.21) < 0.045) return "o";
    return Math.abs(x) < 0.31 ? "-" : ".";
  }
  if (y > 1.55) return textureGlyph(STATUS_BAR, x, y - 1.7, 0.87, 0.3);
  if (y < -1.77) return Math.abs(x) < 0.34 ? "_" : " ";
  if (y < -0.95) return textureGlyph(CALL_CONTROLS, x, y + 1.25, 0.8, 0.65);

  // Leave the center clear for the animated call status.
  const ring = Math.hypot(x / 0.53, (y - 0.16) / 0.62);
  if (ring > 0.88 && ring < 1.08) return ".";
  return " ";
}

export function renderSmartphone(yaw) {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(VIEW_PITCH);
  const sp = Math.sin(VIEW_PITCH);
  const direction = [-cp * sy, sp, cp * cy];
  const rows = [];

  for (let row = 0; row < ROWS; row++) {
    let line = "";
    const up = (ROWS / 2 - row - 0.5) * CELL_HEIGHT;
    for (let column = 0; column < COLUMNS; column++) {
      const right = (column - COLUMNS / 2 + 0.5) * CELL_WIDTH;
      const origin = [right * cy + up * sp * sy, up * cp, right * sy - up * sp * cy];
      const hit = intersectShell(origin, direction, HALF_SIZE);
      if (!hit) {
        line += " ";
        continue;
      }

      const [x, y, z] = origin.map((coordinate, axis) => coordinate + hit.depth * direction[axis]);
      line += smartphoneGlyph(hit.face, x, y, z);
    }
    rows.push(line);
  }

  return rows.join("\n");
}
