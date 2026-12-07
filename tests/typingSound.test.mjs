import assert from 'node:assert/strict';
import { playTypingClick } from '../js/typingSound.js';

class FakeContext {
  state = 'running';
  currentTime = 4;
  destination = { name: 'destination' };
  oscillators = [];
  createOscillator() {
    const oscillator = {
      frequency: {
        setValueAtTime(value, at) { this.initial = [value, at]; },
        exponentialRampToValueAtTime(value, at) { this.final = [value, at]; }
      },
      connect(node) { this.output = node; },
      start(at) { this.startedAt = at; },
      stop(at) { this.stoppedAt = at; }
    };
    this.oscillators.push(oscillator);
    return oscillator;
  }
  createGain() {
    return { gain: {
      setValueAtTime(value, at) { this.initial = [value, at]; },
      exponentialRampToValueAtTime(value, at) { this.final = [value, at]; }
    }, connect(node) { this.output = node; } };
  }
}

const context = new FakeContext(), peakGuardBus = { name: 'shared peak-guard bus' };
const manager = { context, masterGain: peakGuardBus };
assert.equal(playTypingClick(manager, 0), false, 'silence/mute suppresses the tick');
context.state = 'suspended';
assert.equal(playTypingClick(manager, 1), false, 'a suspended context does not create a silent one-off context');
context.state = 'running';
assert.equal(playTypingClick(manager, .5), true);
const [oscillator] = context.oscillators;
assert.equal(oscillator.startedAt, 4);
assert.equal(oscillator.stoppedAt, 4.05);
assert.equal(oscillator.output.gain.initial[0], .06, 'the current effects/master levels scale typing volume');
assert.equal(oscillator.output.output, peakGuardBus, 'typing uses the selected mixer output and final peak guard');
assert.equal(playTypingClick({ context }, 1), true, 'falls back to the audio context destination if there is no mixer bus');
console.log('Typing ticks follow the selected audio bus, gain and unlock state.');
