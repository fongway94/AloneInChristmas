// Play one quiet typing tick through the selected audio manager's shared output bus.
// This keeps it on the chosen output (stage or operator) and inside the final peak guard.
export function playTypingClick(audioManager, volume = 1) {
  const context = audioManager?.context;
  const destination = audioManager?.masterGain || context?.destination;
  const level = Math.max(0, Number(volume) || 0);
  if (!context || context.state !== 'running' || !destination || level === 0) return false;

  const now = context.currentTime;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(1100, now);
  oscillator.frequency.exponentialRampToValueAtTime(900, now + .04);
  gain.gain.setValueAtTime(.12 * level, now);
  gain.gain.exponentialRampToValueAtTime(.001, now + .05);
  oscillator.connect(gain);
  gain.connect(destination);
  oscillator.start(now);
  oscillator.stop(now + .05);
  return true;
}
