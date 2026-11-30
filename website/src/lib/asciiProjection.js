// Intersect an orthographic ray with a box in its local coordinates.
export function intersectShell(origin, direction, size) {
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

export function textureGlyph(texture, x, y, halfWidth, height) {
  const row = Math.floor((0.5 - y / height) * texture.length);
  const column = Math.floor((0.5 + x / (2 * halfWidth)) * texture[0].length);
  return texture[row]?.[column] ?? " ";
}
