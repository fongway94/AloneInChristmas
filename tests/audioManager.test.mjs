import assert from 'node:assert/strict';
import { AudioManager } from '../js/audioManager.js';
class FakeAudio {
  constructor(src) { this.src = src; this.duration = 18.6; this.currentTime = 0; this.paused = true; this.volume = 1; this.playCount = 0; }
  play() { this.paused = false; this.playCount++; return Promise.resolve(); }
  pause() { this.paused = true; }
}
globalThis.Audio = FakeAudio;
const envelopeManager = new AudioManager();
envelopeManager.load({id:'soft-opening',audio:{effects:[{src:'breath-soften.mp3',at:0,volume:1,volumeEnvelope:[{at:0,gain:0},{at:.08,gain:.16},{at:.4,gain:.16},{at:.6,gain:1}]}]}});
envelopeManager.update(.1,true,false);
assert.ok(Math.abs(envelopeManager.tracks[0].audio.volume-.16)<.001,'the inhale is softly attenuated without seeking past its start');
envelopeManager.update(.5,true,false);
assert.ok(Math.abs(envelopeManager.tracks[0].audio.volume-.58)<.01,'the opening voice rises smoothly toward its natural level');
envelopeManager.update(.6,true,false);
assert.equal(envelopeManager.tracks[0].audio.volume,1,'the rest of the recording retains its original level');
envelopeManager.stop();
const realNow = Date.now; let fakeNow = 100000; Date.now = () => fakeNow;
const manager = new AudioManager();
manager.load({ audio: { volume: 1, effects: [{ src: 'prayer.mp3', at: 2, end: 20.7, volume: 1 }] } });
const a = manager.tracks[0].audio;
manager.update(1, true, false); assert.equal(a.playCount, 0);
manager.update(3, true, false, .5); assert.equal(a.playCount, 1); assert.equal(a.volume, .5); assert.equal(a.currentTime, 1); // master fader applies to the original track without altering its source
manager.update(5, false, false); assert.equal(a.paused, true);
fakeNow += 1001; manager.update(5, true, false); assert.equal(a.paused, false); assert.equal(a.currentTime, 3);
manager.update(6, true, true); assert.equal(a.paused, true);
manager.update(21, true, false); assert.equal(a.paused, true);
manager.stop(); assert.equal(manager.tracks.length, 0);
const originalVoice = new AudioManager();
originalVoice.load({id:'recording',audio:{volume:1,effects:[{src:'recording.mp4',at:0,volume:1,kind:'voice'}]}});
originalVoice.update(0,true,false);
assert.equal(originalVoice.tracks[0].audio.volume,1,'original recording plays at unity gain without an extra trim');
originalVoice.stop();
const lateSfx = new AudioManager();
lateSfx.load({id:'late-sfx',audio:{effects:[{src:'assets/audio/sfx/message-v2.wav',at:0,volume:1,kind:'effects'}]}});
lateSfx.update(.2,true,false);
assert.equal(lateSfx.tracks[0].audio.currentTime,0,'short SFX starts at its attack instead of seeking into its tail');
lateSfx.stop();
const inhaleTrim = new AudioManager();
inhaleTrim.load({id:'inhale-trim',audio:{effects:[{src:'opening.mp3',at:0,trimStart:.35,kind:'voice'}]}});
inhaleTrim.update(0,true,false);
assert.equal(inhaleTrim.tracks[0].audio.currentTime,.35,'HTML Audio begins after the configured inhale trim');
inhaleTrim.stop();
const slowNarration = new AudioManager();
slowNarration.load({id:'slow-ending-caption',audio:{effects:[{src:'ending-caption.mp3',at:0,playbackRate:.85,preservePitch:true,kind:'voice'}]}});
assert.equal(slowNarration.tracks[0].audio.playbackRate,.85);
assert.equal(slowNarration.tracks[0].audio.preservesPitch,true,'HTML Audio fallback preserves the generated voice pitch while slowing');
slowNarration.stop();
const layeredMix = new AudioManager();
layeredMix.load({id:'layered-mix',audio:{volume:1,music:{src:'song.mp3',volume:.8},effects:[{src:'voice.mp3',volume:1,kind:'voice'},{src:'effect.wav',volume:.6,kind:'effects'}]}});
layeredMix.update(0,true,false,.5,{music:.4,voice:.2,effects:.3});
assert.ok(Math.abs(layeredMix.tracks[0].audio.volume-.16)<1e-9,'global and scene music sliders attenuate without boosting the music');
assert.ok(Math.abs(layeredMix.tracks[1].audio.volume-.1)<1e-9,'global and scene voice sliders control the original recording');
assert.ok(Math.abs(layeredMix.tracks[2].audio.volume-.09)<1e-9,'master and effects-group sliders control sound effects');
layeredMix.stop();
const closingFade = new AudioManager();
closingFade.load({id:'closing-blackout',audio:{music:{src:'closing-theme.mp3',loop:true,volume:.8,end:8,fadeOut:8}}});
const closingMusic = closingFade.tracks[0].audio;
closingFade.update(0,true,false); assert.equal(closingMusic.volume,.8);
closingFade.update(4,true,false); assert.ok(Math.abs(closingMusic.volume-.4)<.001,'HTML Audio fades music smoothly across the black screen');
closingFade.update(8,true,false); assert.equal(closingMusic.paused,true,'music stops after its fade-out window');
closingFade.stop();
const smooth = new AudioManager();
smooth.load({id:'smooth-a',audio:{volume:1,music:{src:'a.mp3',loop:true,continuity:'a',volume:.6,fadeIn:3,crossfadeDuration:3}}});
smooth.update(20,true,false); assert.ok(Math.abs(smooth.tracks[0].audio.volume - .21) < .001,'late audio starts audibly instead of fading up from silence');
fakeNow += 1000; smooth.update(21,true,false); assert.ok(Math.abs(smooth.tracks[0].audio.volume - .34) < .002,'fade continues from its audible starting level');
smooth.load({id:'smooth-b',audio:{volume:1,music:{src:'b.mp3',loop:true,continuity:'b',volume:.6,fadeIn:3,crossfadeDuration:3}}});
assert.equal(smooth.retiring[0].duration,3000,'old music crossfades for the same three seconds');
smooth.stop();
const htmlBridge = new AudioManager();
const htmlTheme = (id, src) => ({id,audio:{volume:1,music:{src,continuity:id,loop:true,volume:.6,fadeIn:2.4,crossfadeDuration:2.4}}});
htmlBridge.load(htmlTheme('html-a','html-a.mp3')); htmlBridge.update(0,true,false);
const oldHtmlAudio = htmlBridge.tracks[0].audio, oldHtmlVolume = oldHtmlAudio.volume;
htmlBridge.load(htmlTheme('html-b','html-b.mp3'));
htmlBridge.update(0,true,false);
const newHtmlAudio = htmlBridge.tracks[0].audio;
assert.equal(newHtmlAudio.volume,0,'incoming HTML track waits silently while previous theme stays audible');
assert.ok(Math.abs(oldHtmlAudio.volume-oldHtmlVolume)<.001,'outgoing HTML theme is held until replacement playback');
fakeNow += 50; htmlBridge.update(0,true,false);
fakeNow += 1200; htmlBridge.update(0,true,false);
assert.ok(oldHtmlAudio.volume < oldHtmlVolume,'outgoing HTML theme fades after replacement begins');
assert.ok(newHtmlAudio.volume > 0 && newHtmlAudio.volume < .6,'incoming HTML theme fades in during the same transition');
htmlBridge.stop();
const preview = new AudioManager(true); preview.load({audio: {effects: [{src:'x.mp3'}]}}); assert.equal(preview.tracks.length, 0);
Date.now = realNow;
console.log('预录音讯的开始、静音、暂停、音量及结束测试通过。');

// 连续音乐在相邻画面保持播放；切换曲目则在短暂淡化后释放。
const originalNow = Date.now; let now = 1000000; Date.now = () => now;
const mix = new AudioManager();
const bg = (id, src, volume = .2) => ({ id, audio: { volume: 1, music: { src, continuity: src, loop: true, fadeIn: 1, volume } } });
mix.load(bg('a', 'music-a.mp3'));
const firstMusic = mix.tracks[0].audio;
mix.update(2, true, false); firstMusic.currentTime = 2;
mix.load(bg('b', 'music-a.mp3', .1));
assert.equal(mix.tracks[0].audio, firstMusic, '相邻画面不重启相同音乐');
now += 1200; mix.update(1, true, false, 1, { music: .5 });
assert.equal(firstMusic.currentTime, 2); assert.ok(Math.abs(firstMusic.volume - .05) < 1e-9);
mix.load(bg('c', 'music-b.mp3'));
assert.equal(mix.retiring.length, 1); now += 1200; mix.update(2, true, false);
assert.equal(mix.retiring.length, 1, 'old theme waits until replacement playback starts');
mix.update(2, true, false); // observe the newly started track and begin crossfade
now += 2400; mix.update(2, true, false); assert.equal(mix.retiring.length, 0); assert.equal(firstMusic.src, '');
mix.update(2, true, true); assert.equal(mix.tracks[0].audio.paused, true); mix.stop();

// 烟花按间隔重触发，不会连续循环短音效。
const repeated = new AudioManager();
repeated.load({id:'fireworks', audio:{effects:[{src:'firework.wav', at:2, repeatEvery:11}]}});
const boom = repeated.tracks[0].audio; boom.duration = 3.33;
repeated.update(2.2, true, false); assert.equal(boom.playCount, 1);
repeated.update(6, true, false); assert.equal(boom.paused, true);
now += 11000; repeated.update(13.2, true, false); assert.equal(boom.playCount, 2); assert.ok(Math.abs(boom.currentTime - .2) < 1e-8);
repeated.update(14, true, false, .5, { effects: 0 }); assert.equal(boom.volume, 0);
repeated.stop(); Date.now = originalNow;
console.log('连续音轨、淡化、分轨音量与循环触发测试通过。');

// 未就绪或正在定位时不能逐帧重复定位，避免网络缓冲被打断。
const waiting = new AudioManager(); waiting.load({id:'wait',audio:{effects:[{src:'slow.mp3',at:0}]}});
const slow = waiting.tracks[0].audio; slow.readyState = 0;
waiting.update(5,true,false); assert.equal(slow.paused,true); assert.equal(waiting.tracks[0].started,false);
slow.readyState=1; slow.seeking=true; waiting.update(5,true,false); assert.equal(waiting.tracks[0].started,false);
slow.seeking=false; waiting.update(5,true,false); assert.equal(slow.currentTime,5); assert.equal(waiting.tracks[0].started,true); waiting.stop();
console.log('媒体准备与定位保护测试通过。');

// 触摸必须同步触发 play()，即使元数据尚未载入或自动播放刚被拒绝。
const gesture = new AudioManager(); gesture.load({id:'mobile',audio:{music:{src:'music.mp3',volume:.2}}});
const mobile = gesture.tracks[0].audio; mobile.readyState=0;
gesture.update(1,true,false,1,{},true); assert.equal(mobile.playCount,1); assert.equal(mobile.paused,false);
mobile.pause(); gesture.update(1,true,true,1,{},true); assert.equal(mobile.playCount,1, '黑场不可播放');
gesture.update(1,false,false,1,{},true); assert.equal(mobile.playCount,1, '暂停不可播放');
gesture.update(1,true,false,1,{},true); assert.equal(mobile.playCount,2, '手势可立即重试');
gesture.stop();
console.log('移动浏览器手势解锁、黑场和暂停测试通过。');

const noRanges = new AudioManager(); noRanges.load({id:'no-range',audio:{music:{src:'music.mp3'}}});
const stream = noRanges.tracks[0].audio; stream.seekable = {length:1,start:()=>0,end:()=>0};
noRanges.update(8,true,false); assert.equal(stream.currentTime,0); assert.equal(stream.paused,false);
stream.currentTime=1; noRanges.update(10,true,false); assert.equal(stream.currentTime,1, '不可定位时不能反复重置播放');
noRanges.stop();
console.log('不支持随机定位的服务器播放测试通过。');

const replay = new AudioManager();
const replayScene = {id:'prelude',audio:{effects:[{src:'prelude.mp3',at:3,kind:'voice'}]}};
replay.load(replayScene); replay.update(3,true,false);
const firstPlayback = replay.tracks[0].audio;
assert.equal(firstPlayback.playCount,1);
replay.load(replayScene);
assert.equal(firstPlayback.paused,true,'same-scene replay stops the prior audio element');
assert.equal(firstPlayback.src,'','same-scene replay releases the prior media source');
assert.notEqual(replay.tracks[0].audio,firstPlayback,'same-scene replay creates a fresh audio element');
replay.update(0,true,false);
assert.equal(replay.tracks[0].audio.playCount,0,'the prelude cue does not fire before its three-second mark');
replay.update(3,true,false);
assert.equal(replay.tracks[0].audio.playCount,1,'same-scene replay starts once at the cue from the beginning');
replay.stop();
