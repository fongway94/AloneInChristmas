import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { scenes } from '../scenes/index.js';

const bench = scenes.find(scene => scene.id === 'bench-meeting');
assert.equal(bench.duration, 31, 'leave room for the delayed male2 clip to finish');
assert.equal(bench.audio.music.at, 0, 'Scene 7 background music fades in immediately');
assert.equal(bench.audio.music.fadeIn, 3, 'Scene 7 music fades in gently');
assert.ok(bench.audio.ambience.every(track => track.at === 5), 'Scene 7 ambience still waits five seconds');
assert.deepEqual(bench.audio.effects.map(track => track.at), [12, 18.328], 'both voice cues shift by five seconds');
assert.equal(bench.dialogues[0].displayAt, 12, 'the boy’s on-screen question aligns with the recorded voice cue');
assert.equal(bench.dialogues[1].displayAt, 17, 'the girl’s visible response follows the boy’s recorded question');
const prayer = scenes.find(scene => scene.id === 'prayer');
assert.equal(prayer.dialogues[0].displayAt, 3, 'the prayer request subtitle starts with its recording');
assert.deepEqual(prayer.dialogues.filter(line => !/^[（(]/.test(line.text)).slice(-4).map(line => [line.at, line.speaker, line.text]), [
  [30.875, '女孩', '你为什么要为我祷告？我们又不认识。'],
  [37.12, '男孩', '因为耶稣爱你。'],
  [41.104, '女孩', '耶稣……爱我？'],
  [47.539, '男孩', '其实，我也曾经历过很难熬的日子。']
], 'the late Act Seven conversation, including the boy’s final line, follows the recorded cues');
const actEight = scenes.find(scene => scene.id === 'testimony-talk');
assert.equal(actEight.dialogues.at(-1).text, '但我知道，无论发生什么事，我都不需要独自面对。', 'Act Eight keeps the boy’s closing testimony line');
assert.ok([...bench.dialogues, ...prayer.dialogues, ...actEight.dialogues].every(line => ['男孩', '女孩'].includes(line.speaker)), 'Act Seven and Eight subtitles use role labels, not character names');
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
