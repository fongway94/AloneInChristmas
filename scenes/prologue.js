// 开场旁白：黑屏字幕与完整的 Prelude 录音。
const narration = '当大家都在欢庆圣诞时，也许在某个角落，有人正独自面对生活的难处，承受着说不出口的苦，也有些事，怎么努力都由不得自己。\n\n她……该怎么走下去呢？';
export default [
  {
    id: 'opening-narration',
    type: 'opening',
    act: '序幕：一个圣诞夜',
    title: '开场旁白',
    subtitle: '黑屏旁白',
    duration: 29,
    transitionIn: 0,
    background: '',
    caption: narration,
    captionAt: 0,
    description: '正式第一幕前，舞台保持全黑并显示旁白文字；三秒后播放完整的 Prelude 录音。',
    cue: '黑屏显示完整旁白三秒，再从 Music/Prelude.mp4 开头按原速、原音高播放完整录音，不拆段、不调速或额外处理。录音约21.65秒，于场景开始约24.65秒结束；读完后稍作停留，再推进第一幕。',
    audio: {
      volume: 1,
      effects: [
        { src: 'Music/Prelude.mp4', at: 3, volume: 1, kind: 'voice' }
      ]
    }
  }
];
