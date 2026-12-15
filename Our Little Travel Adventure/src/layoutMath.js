const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function moveLayoutPoint(origin, delta, bounds) {
  return {
    x: Number((clamp(origin.x + (delta.dx / bounds.width) * 100, 0, 100)).toFixed(2)),
    y: Number((clamp(origin.y + (delta.dy / bounds.height) * 100, 0, 100)).toFixed(2)),
  };
}
