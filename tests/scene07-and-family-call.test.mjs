import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { scenes } from '../scenes/index.js';

const bench = scenes.find(scene => scene.id === 'bench-meeting');
assert.equal(bench.duration, 31, 'leave room for the delayed male2 clip to finish');
assert.equal(bench.audio.music.at, 0, 'Scene 7 background music fades in immediately');
assert.equal(bench.audio.music.fadeIn, 3, 'Scene 7 music fades in gently');
assert.ok(bench.audio.ambience.every(track => track.at === 5), 'Scene 7 ambience still waits five seconds');
assert.deepEqual(bench.audio.effects.map(track => track.at), [12, 18.328], 'both voice cues shift by five seconds');
const male2 = bench.audio.effects[1];
assert.ok(18.328 + 9.877 < bench.duration, 'male2 finishes before Scene 7 ends');

const call = scenes.find(scene => scene.id === 'family-call');
const ring = call.audio.effects.find(track => track.name === '电话铃声');
const passaway = call.audio.effects.find(track => track.kind === 'voice');
assert.equal(ring.at, 5);
assert.equal(passaway.src, 'Music/passaway.mp4');
assert.equal(passaway.at, 7, 'the replacement begins two seconds after the ring');
assert.equal(passaway.volume, 1, 'the uploaded voice recording plays at unity gain without processing');
assert.ok(existsSync(passaway.src));
console.log('Scene 7 delayed audio and Scene 3 passaway replacement verified.');
