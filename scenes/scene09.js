const bench = 'assets/images/penang-bench-local.png';
const revisedRecordings = new Set([13]);
const recording = (n, at) => ({ src: `Music/Christmas Recording ${n}${revisedRecordings.has(n) ? ' Revised' : ''}.mp4`, at, volume: 1, kind: 'voice' });
const base = { act: '第九幕：因为耶稣爱你', transitionIn: 1.5, audio: { music: null, effects: [], volume: .7 } };
export default [
  { ...base, id: 'friends-arrive', type: 'room', title: '朋友们来了', subtitle: '热情邀请', duration: 29, background: bench, warmth: .5,
    description: '男孩站起身，看看时间，发现圣诞话剧快开始了。朋友们到场，热情地向女孩打招呼并邀请她一起去看。女孩犹豫后轻轻点头，露出久违的笑容。',
    cue: '音乐从场景开始时先进入；其余人声和录音统一延后3秒。male8在5秒替换开场语音；male9在19秒替换邀请语音。保留Christmas Recording 13、14、15的顺序；等录音和演员动作完成后再推进。',
    audio: { music: null, volume: 1, effects: [
      { src: 'Music/male8.mp4', at: 5, volume: 1, kind: 'voice' },
      recording(13, 9),
      recording(14, 11.94),
      { src: 'Music/male9.mp4', at: 19, volume: 1, kind: 'voice' },
      recording(15, 24)
    ] },
    dialogues: [
      { at: 3, speaker: '👦 方炜', text: '哎呀！圣诞话剧快开始了！', note: '看时间' },
      { at: 5, speaker: 'Jessica', text: 'Hey！我们到了！', note: '朋友们上台' },
      { at: 7, speaker: '欣美', text: '快点！圣诞话剧要开始啦！', note: '' },
      { at: 9, speaker: '👥 朋友们', text: '来啦来啦，一起去！你也一起来吧！', note: '热情邀请 ⭐' },
      { at: 11, speaker: '👦 方炜', text: '对了！你要不要跟我们一起去看？', note: '' },
      { at: 13, speaker: '👥 众人', text: 'Merry Christmas！耶稣爱你！', note: '回头向观众，谢幕 ⭐' }
    ] },
  { ...base, id: 'ending', type: 'closing', title: '结尾字幕', subtitle: '因为耶稣爱你', duration: 12, background: 'assets/images/ending-embrace-no-face.png', motion: { preset: 'embrace', intensity: .8 }, warmth: .12, caption: '这个圣诞节，也许你的世界仍有黑暗……\n\n但有一道光，从未离开。\n\n✨ 因为耶稣爱你。', captionAt: 1,
    audio: { music: null, volume: 1, effects: [{ src: 'assets/audio/ending-caption-narration.mp3', at: 2, volume: 1, playbackRate: .85, preservePitch: true, kind: 'voice' }] },
    description: '柔和光芒中的人物张开双臂，字幕出现后由生成的普通话女声以较慢语速朗读同一段结尾文字。',
    cue: '盼望主题音乐持续播放；字幕于1秒出现，生成的普通话女声于2秒以约85%速度开始朗读字幕。音乐不淡出、不停止；停留至少8秒后，手动推进至黑场。' },
  { ...base, id: 'ending-blackout', type: 'blackout', title: '谢幕黑场', subtitle: '音乐渐弱', duration: 8, background: '', motion: { preset: 'none', intensity: 0 },
    description: '最后字幕后进入全黑画面；盼望主题音乐在黑场中平滑淡出。',
    cue: '此画面保持纯黑，盼望主题音乐在8秒内淡出。音乐结束后再手动推进，结束演出。' }
];
