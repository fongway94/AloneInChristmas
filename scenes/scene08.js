const bench = 'assets/images/penang-bench-hope-local.png';
const base = { act: '第八幕：笑容背后的故事', transitionIn: 1.5, audio: { music: null, effects: [], volume: .7 } };
const roundTime = value => Math.round((value + Number.EPSILON) * 1000) / 1000;
const storyCaptionEndAt = 52;
const invitationAt = storyCaptionEndAt;
const invitationDuration = 10.0713;
const invitationEndAt = roundTime(invitationAt + invitationDuration);
const prayerStartAt = roundTime(invitationEndAt + 2);
const exchangeGap = .25;

// Source durations measured from the uploaded recordings. Keep each pastor MP3
// followed by the matching girl's MP4, with a short breath between recordings.
const prayerPairs = [
  { id: '01', pastorDuration: 2.179425, girlDuration: 1.941333, text: '亲爱的天父，' },
  { id: '02', pastorDuration: 4.9058, girlDuration: 5.013333, text: '感谢祢在这个圣诞节把耶稣赐给我们，' },
  { id: '03', pastorDuration: 3.021275, girlDuration: 2.794667, text: '让我认识祢的爱；' },
  { id: '04', pastorDuration: 7.2767, girlDuration: 7.829333, text: '我承认自己有软弱和过犯，我愿意悔改并敞开心门，' },
  { id: '05', pastorDuration: 5.858475, girlDuration: 5.184, text: '接受耶稣作我个人的救主和生命的主，' },
  { id: '06', pastorDuration: 2.426625, girlDuration: 2.368, text: '求祢赦免我、' },
  { id: '07', pastorDuration: 2.9734, girlDuration: 2.624, text: '带领我走未来的路，' },
  { id: '08', pastorDuration: 4.281425, girlDuration: 4.16, text: '奉耶稣基督的名祷告，阿们。' }
];
const prayerEffects = [];
const prayerDialogues = [];
let prayerCursor = prayerStartAt;
for (const pair of prayerPairs) {
  const pastorAt = roundTime(prayerCursor);
  const girlAt = roundTime(pastorAt + pair.pastorDuration + exchangeGap);
  const phraseEndAt = roundTime(girlAt + pair.girlDuration);
  prayerEffects.push(
    { src: `assets/audio/voice-matched/act8-prayer-${pair.id}-pastor.wav`, at: pastorAt, volume: 1, kind: 'voice' },
    { src: `assets/audio/voice-matched/act8-prayer-${pair.id}-girl.wav`, at: girlAt, volume: 1, kind: 'voice' }
  );
  prayerDialogues.push({
    at: pastorAt, displayAt: pastorAt, displayUntil: phraseEndAt,
    speaker: '牧师、女孩', text: pair.text, note: '女孩跟随牧师重复'
  });
  prayerCursor = roundTime(phraseEndAt + exchangeGap);
}
const prayerEndAt = prayerDialogues.at(-1).displayUntil;
const encouragementStartAt = prayerEndAt;
const encouragementLines = [
  { offset: 0, text: '我不知道你的困难什么时候会过去。' },
  { offset: 4.496, text: '但我相信，你的故事还没有结束。' },
  { offset: 7.996, text: '不要放弃。' },
  { offset: 9.996, text: '因为耶稣爱你。', displayUntil: roundTime(encouragementStartAt + 11.648) }
].map(line => {
  const at = roundTime(encouragementStartAt + line.offset);
  return { at, displayAt: at, ...(line.displayUntil == null ? {} : { displayUntil: line.displayUntil }), speaker: '男孩', text: line.text, note: '' };
});
const encouragementEndAt = roundTime(encouragementStartAt + 11.648);
export default [
  { ...base, id: 'testimony-talk', type: 'room', title: '不必独自面对', subtitle: '男孩的分享', duration: 147, background: bench, overlayBackground: 'assets/images/penang-memory.png', lightAt: 2, lightDuration: 4, warmth: .38, caption: '你看着笑容的背后，也许藏着一段不为人知的故事。', captionAt: 43.528, captionDuration: 8.472,
    description: '旁白讲述男孩曾经历痛苦、失落，也曾觉得无法再坚持；他认识耶稣后重新找到力量。故事字幕结束后，男孩邀请女孩一起做决志祷告，牧师逐句带领、女孩逐句跟读；祷告完成后，男孩再继续鼓励她。',
    cue: `PPT 配合呈现男孩过去困境画面。旁白以「原来，他曾经历痛苦」开头；testimony-revised.mp3在2秒开始、约17.1秒结束；19秒播放male6。字幕按说话节奏于18、24.5、30.5、35.5秒依序切换。8th scene Recording.mp4从43.528秒播放，故事字幕显示至52秒；随后播放经过响度匹配的「我相信耶稣可以帮助你」录音，字幕为「我相信耶稣可以帮助你，如果你愿意的话，我可以带领你一起做决志祷告。」录音于约${invitationEndAt}秒结束，再等2秒，于${prayerStartAt}秒开始祷告。牧师与女孩按八组录音逐句交替，牧师先说、女孩跟读；每句字幕从牧师开口持续至女孩跟读完毕，中间录音间隔${exchangeGap}秒，不显示说话者标签。最后一组于${prayerEndAt}秒结束，紧接着male7开始「我不知道你的困难什么时候会过去」，四句鼓励对白依录音节奏显示，录音于${encouragementEndAt}秒结束。所有录音结束后再推进。`,
    audio: { music: null, volume: 1, effects: [
      { src: 'assets/audio/testimony-revised.mp3', at: 2, end: 17.1, volume: 1 },
      { src: 'Music/male6.mp4', at: 19, volume: 1, kind: 'voice' },
      { src: 'Music/8th scene Recording.mp4', at: 43.528, volume: 1, kind: 'voice' },
      { src: 'assets/audio/voice-matched/act8-invitation.wav', at: invitationAt, volume: 1, kind: 'voice' },
      ...prayerEffects,
      { src: 'Music/male7.mp4', at: encouragementStartAt, volume: 1, kind: 'voice' }
    ] },
    dialogues: [
      { at: 18, speaker: '男孩', text: '我以前也以为，只有我自己这么痛苦。', note: '' },
      { at: 24.5, speaker: '男孩', text: '后来才发现，原来每个人都有不容易的时候。', note: '' },
      { at: 30.5, speaker: '男孩', text: '相信耶稣，不代表人生从此没有困难。', note: '' },
      { at: 35.5, speaker: '男孩', text: '但我知道，无论发生什么事，我都不需要独自面对。', note: '' },
      { at: invitationAt, displayAt: invitationAt, displayUntil: invitationEndAt, speaker: '男孩', text: '我相信耶稣可以帮助你，如果你愿意的话，我可以带领你一起做决志祷告。', note: '' },
      ...prayerDialogues,
      ...encouragementLines
    ] }
];
