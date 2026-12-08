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
    description: '正式第一幕前，舞台保持全黑并显示旁白文字；文字出现三秒后才开始播放沿用的普通话女声。两段旁白均略过片头吸气声（仅调整播放起始位置），第一段以约95%速度、最后一句以85%速度播放，均保持原有音高；第二段在第一段结束并停顿一秒后开始。',
    cue: '黑屏显示完整旁白三秒，再播放现有的普通话录音；两段录音只在播放时略过开头约0.55至0.6秒的吸气声，不改动音源文件。第一段以约95%速度、最后一句以85%速度播放，均保持原有音高；第一段结束后留一秒空白，再播放第二段；第二段按测得的电平差提高播放增益，与第一段接近。最后一句读完后停留片刻，再推进第一幕。',
    audio: {
      volume: 1,
      effects: [
        { src: 'assets/audio/opening-narration-part1.mp3', at: 3, trimStart: .55, volume: 1, playbackRate: .95, preservePitch: true, kind: 'voice' },
        // Skip each clip's opening inhale at playback time only; keep source media unchanged.
        // The second cue is shifted to preserve the original full one-second gap after the trimmed first clip.
        { src: 'assets/audio/opening-narration-part2.mp3', at: 19.122019, trimStart: .6, volume: 1, playbackGain: 5.4, playbackRate: .85, preservePitch: true, kind: 'voice' }
      ]
    }
  }
];
