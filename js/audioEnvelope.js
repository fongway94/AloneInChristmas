// Piecewise-linear, playback-only gain automation. Points use media-time seconds and a 0–1 gain.
export function envelopeGain(points, time) {
  if (!Array.isArray(points) || !points.length) return 1;
  if (time <= points[0].at) return points[0].gain;
  for (let index = 1; index < points.length; index++) {
    const left = points[index - 1], right = points[index];
    if (time <= right.at) {
      const span = right.at - left.at;
      if (span <= 0) return right.gain;
      const progress = (time - left.at) / span;
      return left.gain + (right.gain - left.gain) * progress;
    }
  }
  return points.at(-1).gain;
}
