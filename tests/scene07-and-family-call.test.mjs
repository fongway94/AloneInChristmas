import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { scenes } from '../scenes/index.js';

const bench = scenes.find(scene => scene.id === 'bench-meeting');
assert.equal(bench.duration, 35.5, 'leave time for the added pastor introduction and delayed male2 clip to finish');
assert.equal(bench.audio.music.at, 0, 'Scene 7 background music fades in immediately');
assert.equal(bench.audio.music.fadeIn, 3, 'Scene 7 music fades in gently');
assert.ok(bench.audio.ambience.every(track => track.at === 5), 'Scene 7 ambience still waits five seconds');
assert.deepEqual(bench.audio.effects.map(track => track.at), [12, 18.328, 22.698], 'the pastor introduction recording plays between the two existing voice clips after the planned pause');
assert.equal(bench.audio.effects[1].src, 'assets/audio/voice-matched/act7-bmbcc-pastor-intro.wav');
assert.equal(bench.audio.effects[1].volume, 1, 'the processed pastor introduction plays with the project’s standard track level');
assert.equal(bench.audio.effects[1].playbackGain, undefined, 'level matching is baked into a derivative, not a second playback gain');
assert.ok(existsSync(bench.audio.effects[1].src), 'the level-matched pastor introduction is present');
assert.ok(existsSync('Music/我是BMBCC牧师.mp3'), 'the replacement uploaded pastor introduction remains untouched');
assert.equal(bench.dialogues[0].displayAt, 12, 'the boy’s on-screen question aligns with the recorded voice cue');
assert.equal(bench.dialogues[1].displayAt, 17, 'the girl’s visible response follows the boy’s recorded question');
assert.equal(bench.dialogues[2].displayAt, 18.328, 'the pastor introduction subtitle starts with its recording');
assert.equal(bench.dialogues[2].displayUntil, 22.698, 'the pastor introduction subtitle remains while its recording plays');
assert.equal(bench.dialogues[2].text, '我是 BMBCC 的林牧师。');
assert.equal(bench.dialogues[3].displayAt, 22.698, 'the prayer request follows the pastor introduction recording');
assert.equal(bench.dialogues[3].text, '虽然我不知道你经历了什么，但是如果你愿意的话，我可以为你祷告吗？');
const prayer = scenes.find(scene => scene.id === 'prayer');
const prayerLines = prayer.dialogues.filter(line => line.speaker === '男孩' && line.displayAt != null).slice(0, 5);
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
assert.equal(prayer.duration, 62.6, 'the prayer scene leaves two seconds after the replacement testimony recording');
assert.deepEqual(prayer.dialogues.filter(line => !/^[（(]/.test(line.text)).slice(-5).map(line => [line.at, line.speaker, line.text]), [
  [30.875, '女孩', '你为什么要为我祷告？我们又不认识。'],
  [37.12, '男孩', '因为耶稣爱你。'],
  [41.104, '女孩', '耶稣……爱我？'],
  [47.539, '男孩', '其实我也曾经……经历过很难熬的日子。'],
  [54, '男孩', '后来我在圣诞节认识了耶稣，耶稣祂改变了我的生命']
], 'the added testimony line follows the boy’s account of his difficult days');
const testimonyTrack = prayer.audio.effects.at(-1);
assert.equal(testimonyTrack.src, 'Music/后来我认识了耶稣.mp3');
assert.equal(testimonyTrack.at, 54);
assert.ok(existsSync(testimonyTrack.src), 'the replacement testimony audio recording is present');
assert.equal(prayer.dialogues.at(-1).displayUntil, 60.552, 'the subtitle remains through the replacement recording');
const actEight = scenes.find(scene => scene.id === 'testimony-talk');
assert.match(actEight.description, /^旁白讲述男孩曾经历痛苦、失落/, 'Act Eight retains the revised narration wording');
assert.equal(actEight.audio.effects[0].src, 'assets/audio/testimony-revised.mp3', 'Act Eight plays the corrected narration recording');
assert.ok(existsSync(actEight.audio.effects[0].src), 'the corrected Act Eight narration recording is present');
assert.match(actEight.cue, /旁白以「原来，他曾经历痛苦」开头/);
assert.equal(actEight.duration, 147, 'the scene allows the prayer pairs and shifted encouragement to finish');
assert.deepEqual(actEight.dialogues.slice(0, 4).map(line => line.at), [18, 24.5, 30.5, 35.5], 'the testimony subtitles retain their original cues');
assert.equal(actEight.dialogues[0].text, '我以前也以为，只有我自己这么痛苦。', 'Act Eight adds 我自己 to the testimony line');
assert.equal(actEight.caption, '你看着笑容的背后，也许藏着一段不为人知的故事。');
assert.equal(actEight.captionDuration, 8.472, 'the story caption fades out at 52 seconds');
const invitation = actEight.audio.effects.find(track => track.src === 'assets/audio/voice-matched/act8-invitation.wav');
assert.equal(invitation.at, 52, 'the invitation recording follows the story caption');
assert.ok(existsSync(invitation.src));
assert.ok(existsSync('Music/我相信耶稣可以帮助你.mp3'), 'the uploaded invitation original remains untouched');
assert.equal(actEight.dialogues[4].displayAt, 52);
assert.equal(actEight.dialogues[4].displayUntil, 62.071);
assert.equal(actEight.dialogues[4].text, '我相信耶稣可以帮助你，如果你愿意的话，我可以带领你一起做决志祷告。');
const prayerPairs = [
  ['亲爱的天父', '亲爱的天父，', 64.071, 66.5, 68.441],
  ['感谢你在这个圣诞节', '感谢祢在这个圣诞节把耶稣赐给我们，', 68.691, 73.847, 78.86],
  ['让我认识你的爱', '让我认识祢的爱；', 79.11, 82.381, 85.176],
  ['我承认软弱和过犯', '我承认自己有软弱和过犯，我愿意悔改并敞开心门，', 85.426, 92.953, 100.782],
  ['接受耶稣', '接受耶稣作我个人的救主和生命的主，', 101.032, 107.14, 112.324],
  ['求你赦免我', '求祢赦免我、', 112.574, 115.251, 117.619],
  ['带领我走未来的路', '带领我走未来的路，', 117.869, 121.092, 123.716],
  ['阿们', '奉耶稣基督的名祷告，阿们。', 123.966, 128.497, 132.657]
];
assert.equal(prayerPairs[0][2] - actEight.dialogues[4].displayUntil, 2, 'leave two seconds between the invitation and the first prayer line');
const prayerTracks = actEight.audio.effects.filter(track => track.src.includes('/act8-prayer-'));
assert.equal(prayerTracks.length, 16, 'the eight lines each have one pastor and one girl recording');
for (let i = 0; i < prayerPairs.length; i++) {
  const [stem, text, start, girlAt, end] = prayerPairs[i];
  const pairId = String(i + 1).padStart(2, '0');
  assert.equal(prayerTracks[i * 2].src, `assets/audio/voice-matched/act8-prayer-${pairId}-pastor.wav`);
  assert.equal(prayerTracks[i * 2 + 1].src, `assets/audio/voice-matched/act8-prayer-${pairId}-girl.wav`);
  assert.ok(existsSync(prayerTracks[i * 2].src) && existsSync(prayerTracks[i * 2 + 1].src));
  assert.ok(existsSync(`Music/${stem} - 牧师.mp3`) && existsSync(`Music/${stem} - 女孩.mp4`), 'unprocessed prayer originals remain available');
  assert.equal(prayerTracks[i * 2].at, start, `pastor leads prayer line ${i + 1}`);
  assert.equal(prayerTracks[i * 2 + 1].at, girlAt, `girl repeats prayer line ${i + 1} after the pastor`);
  assert.equal(actEight.dialogues[5 + i].text, text);
  assert.equal(actEight.dialogues[5 + i].displayAt, start);
  assert.equal(actEight.dialogues[5 + i].displayUntil, end, 'each sentence stays visible through the girl’s repetition');
}
const male7 = actEight.audio.effects.at(-1);
assert.equal(male7.src, 'Music/male7.mp4');
assert.equal(male7.at, 132.657, 'male7 starts only after the final girl response');
assert.equal(actEight.dialogues[13].at, male7.at);
assert.deepEqual(actEight.dialogues.slice(13).map(line => line.at), [132.657, 137.153, 140.653, 142.653]);
assert.equal(actEight.dialogues.at(-1).text, '因为耶稣爱你。', 'Act Eight retains the final encouragement');
assert.equal(actEight.dialogues.at(-1).displayUntil, 144.305, 'the final encouragement ends with the male7 recording');
const script = readFileSync('SCRIPT.md', 'utf8');
assert.match(script, /虽然我不知道你经历了什么，但是如果你愿意的话/);
assert.match(script, /后来我在圣诞节认识了耶稣，耶稣祂改变了我的生命/);
assert.match(readFileSync('scenes/index.js', 'utf8'), /scene07\.js\?v=act7-testimony-line2/);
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
