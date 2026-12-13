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
assert.equal(bench.dialogues[2].displayAt, 18.328, 'the prayer request stays in the bench scene with the male2 recording');
assert.equal(bench.dialogues[2].text, '虽然我不知道你经历了什么，但如果你愿意的话，我可以为你祷告吗？');
const prayer = scenes.find(scene => scene.id === 'prayer');
assert.equal(prayer.captionAt, 4.55, 'the first prayer caption appears when male3 begins speaking after its opening silence');
assert.match(prayer.caption, /^亲爱的主耶稣，虽然我不知道她经历了什么/);
assert.deepEqual(prayer.captionPages.map(page => page.at), [4.55, 6.6, 10.05, 12.05, 14.75, 16.5, 17.95, 20.45, 22.1, 24.7, 27.15], 'the prayer phrases change at the recording pauses');
assert.equal(prayer.captionPages.map(page => page.text).join(''), prayer.caption.replaceAll('\n\n', ''), 'the timed prayer phrases preserve the full prayer wording');
assert.equal(prayer.captionEndAt, 27.875, 'the prayer text fades out at the end of male3 before the late conversation begins');
assert.ok(!prayer.dialogues.some(line => line.text.includes('我可以为你祷告吗')), 'the permission question is not duplicated in the next scene');
assert.deepEqual(prayer.dialogues.filter(line => !/^[（(]/.test(line.text)).slice(-4).map(line => [line.at, line.speaker, line.text]), [
  [30.875, '女孩', '你为什么要为我祷告？我们又不认识。'],
  [37.12, '男孩', '因为耶稣爱你。'],
  [41.104, '女孩', '耶稣……爱我？'],
  [47.539, '男孩', '其实我也曾经……经历过很难熬的日子。']
], 'the late Act Seven conversation, including the boy’s final line, follows the recorded cues');
const actEight = scenes.find(scene => scene.id === 'testimony-talk');
assert.deepEqual(actEight.dialogues.map(line => line.at), [18, 24.5, 30.5, 35.5, 53.504, 58, 61.5, 63.5], 'Act Eight subtitles follow both recorded speech clips in order');
assert.equal(actEight.dialogues[0].text, '我以前也以为，只有我自己这么痛苦。', 'Act Eight adds 我自己 to the testimony line');
assert.equal(actEight.dialogues.at(-1).text, '因为耶稣爱你。', 'Act Eight shows the final encouragement');
assert.equal(actEight.dialogues.at(-1).displayUntil, 65.152, 'the final encouragement ends with the male7 recording');
assert.equal(actEight.caption, '你看着笑容的背后，也许藏着一段不为人知的故事。');
assert.equal(actEight.captionDuration, 8.472, 'the story caption fades out at 52 seconds');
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
