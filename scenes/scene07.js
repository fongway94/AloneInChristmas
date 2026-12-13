const bench = 'assets/images/penang-bench-local.png';
const voice = (file, at) => ({ src: `Music/${file}.mp4`, at, volume: 1, kind: 'voice' });
const base = { act: '第七幕：长椅上的祷告', transitionIn: 1.5, audio: { music: null, effects: [], volume: .7 } };
export default [
  { ...base, id: 'bench-meeting', type: 'room', title: '长椅上的相遇', subtitle: '你还好吗？', duration: 31, background: bench, warmth: .12,
    description: '女孩看见长椅，走过去坐下，望着远方，没有留意旁边的男孩。男孩轻声问：「你还好吗？」女孩摇头、流泪；男孩没有追问，只是陪伴她。',
    cue: '使用实体长椅，男孩先坐在一旁。背景音乐从场景0秒开始柔和渐入，街道环境在5秒后加入；场景开始12秒后播放male1，male1结束后等3秒播放male2。male2约28.2秒结束；等录音和演员表演完成后再推进。',
    audio: { music: null, volume: 1, effects: [voice('male1', 12), voice('male2', 18.328)] },
    dialogues: [
      { at: 4, displayAt: 12, speaker: '男孩', text: '你还好吗？', note: '轻声' },
      { at: 8, displayAt: 17, speaker: '女孩', text: '（没有回答，只是轻轻摇头，眼泪慢慢流下）', note: '' },
      { at: 18.328, displayAt: 18.328, speaker: '男孩', text: '虽然我不知道你经历了什么，但如果你愿意的话，我可以为你祷告吗？', note: '' }
    ] },
  { ...base, id: 'prayer', type: 'room', title: '为她祷告', subtitle: '预录祷告', duration: 56, background: 'assets/images/penang-bench-prayer-local.png', warmth: .24, caption: '亲爱的主耶稣，虽然我不知道她经历了什么，但祢都知道。\n\n求祢安慰她受伤的心，擦干她的眼泪。\n\n让她知道，即使在最孤独的时候，她也不是一个人。\n\n因为祢一直爱着她。\n\n奉主耶稣基督的名祷告，阿们。', captionAt: 4.55, captionPages: [
    { at: 4.55, text: '亲爱的主耶稣，' },
    { at: 6.6, text: '虽然我不知道她经历了什么，' },
    { at: 10.05, text: '但祢都知道。' },
    { at: 12.05, text: '求祢安慰她受伤的心，' },
    { at: 14.75, text: '擦干她的眼泪。' },
    { at: 16.5, text: '让她知道，' },
    { at: 17.95, text: '即使在最孤独的时候，' },
    { at: 20.45, text: '她也不是一个人。' },
    { at: 22.1, text: '因为祢一直爱着她。' },
    { at: 24.7, text: '奉主耶稣基督的名祷告，' },
    { at: 27.15, text: '阿们。' }
  ], captionEndAt: 27.875,
    audio: { music: null, volume: 1, effects: [
      voice('male3', 3),
      voice('female1', 30.875),
      voice('male4', 37.12),
      voice('female2', 41.104),
      voice('male5', 47.539)
    ] },
    description: '男孩询问是否可以为她祷告；女孩惊讶、犹豫，最后轻轻点头。男孩低头、双手合十，为女孩祷告。',
    cue: '录音顺序：male3从3秒开始；祷告字幕按录音中的停顿，在4.55、6.6、10.05、12.05、14.75、16.5、17.95、20.45、22.1、24.7及27.15秒逐句显示，并在27.875秒淡出；之后结束3秒后female1，再依序播放male4、female2、male5。所有预录对白结束、演员表演完成后再推进。',
    dialogues: [
      { at: 10, speaker: '女孩', text: '（惊讶地看着他，犹豫片刻后，轻轻点头）', note: '' },
      { at: 30.875, speaker: '女孩', text: '你为什么要为我祷告？我们又不认识。', note: '' },
      { at: 37.12, speaker: '男孩', text: '因为耶稣爱你。', note: '' },
      { at: 41.104, speaker: '女孩', text: '耶稣……爱我？', note: '' },
      { at: 47.539, speaker: '男孩', text: '其实我也曾经……经历过很难熬的日子。', note: '' }
    ] }
];
