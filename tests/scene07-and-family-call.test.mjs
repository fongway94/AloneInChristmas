import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { scenes } from '../scenes/index.js';

const bench = scenes.find(scene => scene.id === 'bench-meeting');
assert.equal(bench.duration, 35.5, 'leave time for the added pastor introduction and delayed male2 clip to finish');
assert.equal(bench.audio.music.at, 0, 'Scene 7 background music fades in immediately');
assert.equal(bench.audio.music.fadeIn, 3, 'Scene 7 music fades in gently');
assert.ok(bench.audio.ambience.every(track => track.at === 5), 'Scene 7 ambience still waits five seconds');
assert.deepEqual(bench.audio.effects.map(track => track.at), [12, 18.328, 22.698], 'the pastor introduction recording plays between the two existing voice clips after the planned pause');
assert.equal(bench.audio.effects[1].src, 'Music/我是牧师.mp3');
assert.equal(bench.audio.effects[1].volume, 1, 'the pastor introduction keeps its original recording volume');
assert.equal(bench.audio.effects[1].playbackGain, undefined, 'the pastor introduction receives no playback gain adjustment');
assert.ok(existsSync(bench.audio.effects[1].src), 'the uploaded pastor introduction recording is present');
assert.equal(bench.dialogues[0].displayAt, 12, 'the boy’s on-screen question aligns with the recorded voice cue');
assert.equal(bench.dialogues[1].displayAt, 17, 'the girl’s visible response follows the boy’s recorded question');
assert.equal(bench.dialogues[2].displayAt, 18.328, 'the pastor introduction subtitle starts with its recording');
assert.equal(bench.dialogues[2].displayUntil, 22.698, 'the pastor introduction subtitle remains while its recording plays');
assert.equal(bench.dialogues[2].text, '我是 BMBCC 的林牧师。');
assert.equal(bench.dialogues[3].displayAt, 22.698, 'the prayer request follows the pastor introduction recording');
assert.equal(bench.dialogues[3].text, '虽然我不知道你经历了什么，但是如果你愿意的话，我可以为你祷告吗？');
const prayer = scenes.find(scene => scene.id === 'prayer');
const prayerLines = prayer.dialogues.filter(line => line.speaker === '男孩' && line.displayAt != null);
assert.deepEqual(prayerLines.map(line => [line.displayAt, line.text]), [
  [4.55, '亲爱的主耶稣，虽然我不知道她经历了什么，但祢都知道。'],
  [12.05, '求祢安慰她受伤的心，擦干她的眼泪。'],
  [16.5, '让她知道，即使在最孤独的时候，她也不是一个人。'],
  [22.1, '因为祢一直爱着她。'],
  [24.7, '奉主耶稣基督的名祷告，阿们。']
], 'the prayer appears as five full sentences timed to the speech in bottom dialogue style');
assert.equal(prayerLines.at(-1).displayUntil, 27.875, 'the last prayer sentence fades out at the end of male3 before the late conversation begins');
assert.ok(!prayer.caption, 'the prayer does not also show as a center-screen paragraph');
assert.ok(!prayer.dialogues.some(line => line.text.includes('我可以为你祷告吗')), 'the permission question is not duplicated in the next scene');
assert.deepEqual(prayer.dialogues.filter(line => !/^[（(]/.test(line.text)).slice(-4).map(line => [line.at, line.speaker, line.text]), [
  [30.875, '女孩', '你为什么要为我祷告？我们又不认识。'],
  [37.12, '男孩', '因为耶稣爱你。'],
  [41.104, '女孩', '耶稣……爱我？'],
  [47.539, '男孩', '其实我也曾经……经历过很难熬的日子。']
], 'the late Act Seven conversation, including the boy’s final line, follows the recorded cues');
const actEight = scenes.find(scene => scene.id === 'testimony-talk');
assert.ok(actEight.description.startsWith('旁白：原来，他曾经历痛苦、失落'), 'Act Eight scene notes use the revised narration wording');
assert.equal(actEight.audio.effects[0].src, 'assets/audio/testimony-revised.mp3', 'Act Eight plays the corrected narration recording');
assert.ok(existsSync(actEight.audio.effects[0].src), 'the corrected Act Eight narration recording is present');
assert.match(actEight.cue, /旁白以「原来，他曾经历痛苦」开头/);
assert.deepEqual(actEight.dialogues.map(line => line.at), [18, 24.5, 30.5, 35.5, 53.504, 58, 61.5, 63.5], 'Act Eight subtitles follow both recorded speech clips in order');
assert.equal(actEight.dialogues[0].text, '我以前也以为，只有我自己这么痛苦。', 'Act Eight adds 我自己 to the testimony line');
assert.equal(actEight.dialogues.at(-1).text, '因为耶稣爱你。', 'Act Eight shows the final encouragement');
assert.equal(actEight.dialogues.at(-1).displayUntil, 65.152, 'the final encouragement ends with the male7 recording');
assert.equal(actEight.caption, '你看着笑容的背后，也许藏着一段不为人知的故事。');
assert.equal(actEight.captionDuration, 8.472, 'the story caption fades out at 52 seconds');
const script = readFileSync('SCRIPT.md', 'utf8');
assert.match(script, /虽然我不知道你经历了什么，但是如果你愿意的话/);
assert.match(script, /旁白预录：原来，他曾经历痛苦、失落/);
const male2 = bench.audio.effects[2];
assert.ok(22.698 + 9.877 < bench.duration, 'male2 finishes before Scene 7 ends after the inserted pastor introduction');

const call = scenes.find(scene => scene.id === 'family-call');
const ring = call.audio.effects.find(track => track.name === '电话铃声');
const passaway = call.audio.effects.find(track => track.kind === 'voice');
assert.equal(ring.at, 5);
assert.equal(passaway.src, 'Music/passaway.mp4');
assert.equal(passaway.at, 7, 'the replacement begins two seconds after the ring');
assert.equal(passaway.volume, 1, 'the uploaded voice recording plays at unity gain without processing');
assert.ok(existsSync(passaway.src));
console.log('Scene 7 delayed audio and Scene 3 passaway replacement verified.');
