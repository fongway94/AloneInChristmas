const bench = 'assets/images/penang-bench-hope-local.png';
const base = { act: '第八幕：笑容背后的故事', transitionIn: 1.5, audio: { music: null, effects: [], volume: .7 } };
export default [
  { ...base, id: 'testimony-talk', type: 'room', title: '不必独自面对', subtitle: '男孩的分享', duration: 70, background: bench, overlayBackground: 'assets/images/penang-memory.png', lightAt: 2, lightDuration: 4, warmth: .38, caption: '你看着笑容的背后，也许藏着一段不为人知的故事。', captionAt: 43.528, captionDuration: 8.472,
    description: '旁白：原来，他曾经历痛苦、失落，也曾觉得自己无法再坚持下去；但在最无助的时候，他认识了耶稣，并透过信仰与身边人的陪伴，重新找到面对生活的力量。女孩安静聆听。背景显示他过去经历困境的画面。',
    cue: 'PPT 配合呈现他过去困境画面。旁白以「原来，他曾经历痛苦」开头；testimony-revised.mp3在2秒开始、约17.1秒结束；19秒播放male6。字幕按说话节奏于18、24.5、30.5、35.5秒依序切换。male6结束后播放「你看见的笑容……」录音（8th scene Recording.mp4），对应字幕于43.528秒出现并在52秒淡出；male7于53.504秒开始，其四句鼓励对白字幕依序对应录音节奏。所有录音结束后再推进。',
    audio: { music: null, volume: 1, effects: [
      { src: 'assets/audio/testimony-revised.mp3', at: 2, end: 17.1, volume: 1 },
      { src: 'Music/male6.mp4', at: 19, volume: 1, kind: 'voice' },
      { src: 'Music/8th scene Recording.mp4', at: 43.528, volume: 1, kind: 'voice' },
      { src: 'Music/male7.mp4', at: 53.504, volume: 1, kind: 'voice' }
    ] },
    dialogues: [
      { at: 18, speaker: '男孩', text: '我以前也以为，只有我自己这么痛苦。', note: '' },
      { at: 24.5, speaker: '男孩', text: '后来才发现，原来每个人都有不容易的时候。', note: '' },
      { at: 30.5, speaker: '男孩', text: '相信耶稣，不代表人生从此没有困难。', note: '' },
      { at: 35.5, speaker: '男孩', text: '但我知道，无论发生什么事，我都不需要独自面对。', note: '' },
      { at: 53.504, speaker: '男孩', text: '我不知道你的困难什么时候会过去。', note: '' },
      { at: 58, speaker: '男孩', text: '但我相信，你的故事还没有结束。', note: '' },
      { at: 61.5, speaker: '男孩', text: '不要放弃。', note: '' },
      { at: 63.5, displayUntil: 65.152, speaker: '男孩', text: '因为耶稣爱你。', note: '' }
    ] }
];
