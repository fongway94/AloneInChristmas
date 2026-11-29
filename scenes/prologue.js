// 开场旁白：黑屏字幕与温柔、略慢的普通话女声。
const narration = '当大家都在欢庆圣诞时，也许在某个角落，有人正独自面对生活的难处，承受着说不出口的苦，也有些事，怎么努力都由不得自己。\n\n她……该怎么走下去呢？';
export default [
  {
    id: 'opening-narration',
    type: 'opening',
    act: '序幕：一个圣诞夜',
    title: '开场旁白',
    subtitle: '黑屏旁白',
    duration: 20,
    transitionIn: 0,
    background: '',
    caption: narration,
    captionAt: 0,
    description: '正式第一幕前，舞台保持全黑并显示旁白文字；普通话女声以约0.85倍速、保持原音高的自然语速朗读。第一段结束后停顿一秒，再读最后一句。',
    cue: '黑屏显示完整旁白。旁白音频已做保留原音高的慢速处理（约0.85倍速）；opening-narration-part1.mp3结束后留一秒空白，再播放opening-narration-part2.mp3。最后一句读完后停留片刻，再推进第一幕。',
    audio: {
      volume: 1,
      effects: [
        { src: 'assets/audio/opening-narration-part1.mp3', at: 0, volume: 1, kind: 'voice', playbackRate: 1 },
        { src: 'assets/audio/opening-narration-part2.mp3', at: 15.83755, volume: 1, kind: 'voice', playbackRate: 1 }
      ]
    }
  }
];
