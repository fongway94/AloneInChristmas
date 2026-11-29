const bench = 'assets/images/penang-bench-local.png';
const revisedRecordings = new Set([13]);
const recording = (n, at, volume = 5) => ({ src: `Music/Christmas Recording ${n}${revisedRecordings.has(n) ? ' Revised' : ''}.mp4`, at, volume, kind: 'voice' });
const base = { act: '第九幕：因为耶稣爱你', transitionIn: 1.5, audio: { music: null, effects: [], volume: .7 } };
export default [
  { ...base, id: 'friends-arrive', type: 'room', title: '朋友们来了', subtitle: '热情邀请', duration: 25, background: bench, warmth: .5,
    description: '男孩站起身，看看时间，发现圣诞话剧快开始了。朋友们到场，热情地向女孩打招呼并邀请她一起去看。女孩犹豫后轻轻点头，露出久违的笑容。',
    cue: 'male8在场景开始后2秒替换开场语音；保留Christmas Recording 13和14。male9在约16秒替换邀请语音，结束后再播放Christmas Recording 15；等女孩点头笑容出现后再推进。',
    audio: { music: null, volume: 1, effects: [
      { src: 'Music/male8.mp4', at: 2, volume: 12, kind: 'voice' },
      recording(13, 6),
      recording(14, 8.94),
      { src: 'Music/male9.mp4', at: 16, volume: 12, kind: 'voice' },
      recording(15, 21)
    ] },
    dialogues: [
      { at: 3, speaker: '👦 方炜', text: '哎呀！圣诞话剧快开始了！', note: '看时间' },
      { at: 5, speaker: 'Jessica', text: 'Hey！我们到了！', note: '朋友们上台' },
      { at: 7, speaker: '欣美', text: '快点！圣诞话剧要开始啦！', note: '' },
      { at: 9, speaker: '👥 朋友们', text: '来啦来啦，一起去！你也一起来吧！', note: '热情邀请 ⭐' },
      { at: 11, speaker: '👦 方炜', text: '对了！你要不要跟我们一起去看？', note: '' },
      { at: 13, speaker: '👥 众人', text: 'Merry Christmas！耶稣爱你！', note: '回头向观众，谢幕 ⭐' }
    ] },
  { ...base, id: 'ending', type: 'closing', title: '结尾字幕', subtitle: '因为耶稣爱你', duration: 12, background: 'assets/images/ending-embrace.png', motion: { preset: 'embrace', intensity: .8 }, warmth: .12, caption: '这个圣诞节，也许你的世界仍有黑暗……\n\n但有一道光，从未离开。\n\n✨ 因为耶稣爱你。', captionAt: 1,
    description: '柔和光芒中的人物张开双臂，最后一句字幕保持。',
    cue: '音乐推至最高点，众人向观众微笑。停留至少 8 秒后熄灯。' }
];
