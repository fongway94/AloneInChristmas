// 开场旁白：黑屏字幕与温柔、略慢的普通话女声。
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
    description: '正式第一幕前，舞台保持全黑并显示旁白文字；三秒后从录音最开头播放第一段，轻柔压低开头吸气声并平滑带入原声语句；最后一句以85%速度播放并保持原有音高，两段间留一秒停顿。',
    cue: '黑屏显示完整旁白三秒，再从录音最开头播放第一段；不裁切吸气声或任何说话内容，开头吸气声只在播放时轻柔压低，并平滑恢复到原有录音电平。第一段按原速播放；第一段结束后留一秒空白，再播放第二段；第二段以85%速度、保持原有音高，并按测得的电平差提高播放增益，与第一段接近。最后一句读完后停留片刻，再推进第一幕。',
    audio: {
      volume: 1,
      effects: [
        { src: 'assets/audio/opening-narration-part1.mp3', at: 3, volume: 1, kind: 'voice', volumeEnvelope: [
          { at: 0, gain: 0 }, { at: .08, gain: .16 }, { at: .4, gain: .16 }, { at: .6, gain: 1 }
        ] },
        // Keep the complete first take and one full second of silence before the final question.
        { src: 'assets/audio/opening-narration-part2.mp3', at: 18.915918, volume: 1, playbackGain: 5.4, playbackRate: .85, preservePitch: true, kind: 'voice' }
      ]
    }
  }
];
