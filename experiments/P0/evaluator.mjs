// Pure logical state; no clock, rendering or external assets.
export function evaluateAt(t) {
  if (!Number.isInteger(t) || t < 0 || t > 10000) throw new RangeError("Expected integer milliseconds in [0, 10000]");
  return {x:t/1000,intensity:t>=5000?1:0};
}
