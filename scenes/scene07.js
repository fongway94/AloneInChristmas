const bench = 'assets/images/penang-bench-local.png';
const voice = (file, at) => ({ src: `Music/${file}.mp4`, at, volume: 1, kind: 'voice' });
const base = { act: '第七幕：长椅上的祷告', transitionIn: 1.5, audio: { music: null, effects: [], volume: .7 } };
export default [
  { ...base, id: 'bench-meeting', type: 'room', title: '长椅上的相遇', subtitle: '你还好吗？', duration: 35.5, background: bench, warmth: .12,
    description: '女孩看见长椅，走过去坐下，望着远方，没有留意旁边的男孩。男孩轻声问：「你还好吗？」女孩摇头、流泪；停顿后，男孩介绍自己：「我是 BMBCC 的林牧师」，再询问是否可以为她祷告。',
    cue: '使用实体长椅，男孩先坐在一旁。背景音乐从场景0秒开始柔和渐入，街道环境在5秒后加入；场景开始12秒后播放male1。male1于15.328秒结束，停顿3秒后于18.328秒播放与male1响度匹配的牧师自我介绍录音；录音约3.46秒，结束后停顿约0.91秒，于22.698秒播放male2。male2约32.58秒结束；等录音和演员表演完成后再推进。',
    audio: { music: null, volume: 1, effects: [
      voice('male1', 12),
      { src: 'assets/audio/voice-matched/act7-bmbcc-pastor-intro.wav', at: 18.328, volume: 1, kind: 'voice' },
      voice('male2', 22.698)
    ] },
    dialogues: [
      { at: 4, displayAt: 12, speaker: '男孩', text: '你还好吗？', note: '轻声' },
      { at: 8, displayAt: 17, speaker: '女孩', text: '（没有回答，只是轻轻摇头，眼泪慢慢流下）', note: '' },
      { at: 18.328, displayAt: 18.328, displayUntil: 22.698, speaker: '男孩', text: '我是 BMBCC 的林牧师。', note: '' },
      { at: 22.698, displayAt: 22.698, speaker: '男孩', text: '虽然我不知道你经历了什么，但是如果你愿意的话，我可以为你祷告吗？', note: '' }
    ] },
  { ...base, id: 'prayer', type: 'room', title: '为她祷告', subtitle: '预录祷告', duration: 62.6, background: 'assets/images/penang-bench-prayer-local.png', warmth: .24,
    audio: { music: null, volume: 1, effects: [
      voice('male3', 3),
      voice('female1', 30.875),
      voice('male4', 37.12),
      voice('female2', 41.104),
      voice('male5', 47.539),
      { src: 'Music/后来我认识了耶稣.mp3', at: 54, volume: 1, kind: 'voice' }
    ] },
    description: '男孩询问是否可以为她祷告；女孩惊讶、犹豫，最后轻轻点头。男孩低头、双手合十，为女孩祷告；之后分享自己认识耶稣、生命改变的经历。',
    cue: '录音顺序：male3从3秒开始；五句祷告字幕在4.55、12.05、16.5、22.1、24.7秒依次显示于画面下方，并于27.875秒淡出；之后结束3秒后female1，再依序播放male4、female2、male5。male5于47.539秒开始、约53.982秒结束；随后于54秒播放「后来我认识了耶稣.mp3」，约60.55秒结束；再停留约2秒后推进，所有预录对白结束、演员表演完成后再推进。',
    dialogues: [
      { at: 4.55, displayAt: 4.55, speaker: '男孩', text: '亲爱的主耶稣，虽然我不知道她经历了什么，但祢都知道。', note: '' },
      { at: 12.05, displayAt: 12.05, speaker: '男孩', text: '求祢安慰她受伤的心，擦干她的眼泪。', note: '' },
      { at: 16.5, displayAt: 16.5, speaker: '男孩', text: '让她知道，即使在最孤独的时候，她也不是一个人。', note: '' },
      { at: 22.1, displayAt: 22.1, speaker: '男孩', text: '因为祢一直爱着她。', note: '' },
      { at: 24.7, displayAt: 24.7, displayUntil: 27.875, speaker: '男孩', text: '奉主耶稣基督的名祷告，阿们。', note: '' },
      { at: 10, speaker: '女孩', text: '（惊讶地看着他，犹豫片刻后，轻轻点头）', note: '' },
      { at: 30.875, speaker: '女孩', text: '你为什么要为我祷告？我们又不认识。', note: '' },
      { at: 37.12, speaker: '男孩', text: '因为耶稣爱你。', note: '' },
      { at: 41.104, speaker: '女孩', text: '耶稣……爱我？', note: '' },
      { at: 47.539, speaker: '男孩', text: '其实我也曾经……经历过很难熬的日子。', note: '' },
      { at: 54, displayAt: 54, displayUntil: 60.552, speaker: '男孩', text: '后来我在圣诞节认识了耶稣，耶稣祂改变了我的生命', note: '' }
    ] }
];
