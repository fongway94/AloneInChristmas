import assert from 'node:assert/strict';
import { WebAudioManager } from '../js/webAudioManager.js';
class FakeContext {
  constructor() { this.state = 'suspended'; this.currentTime = 0; this.destination = {}; this.created = []; this.compressorCount = 0; }
  resume() { this.state = 'running'; return Promise.resolve(); }
  decodeAudioData() { return Promise.resolve({duration: 10}); }
  createGain() { return { gain: { setValueAtTime(v) { this.value = v; }, setTargetAtTime(v) { this.value = v; } }, connect() {}, disconnect() {} }; }
  createDynamicsCompressor() { this.compressorCount++; this.lastCompressor = { threshold:{value:0}, knee:{value:0}, ratio:{value:0}, attack:{value:0}, release:{value:0}, connect() {}, disconnect() {} }; return this.lastCompressor; }
  createBufferSource() {
    const node = { playbackRate: {value:1}, detune: {value:0}, connect() {}, disconnect() {}, start(when, offset) { this.started = true; this.offset = offset; }, stop() { this.stopped = true; }, onended: null };
    this.created.push(node); return node;
  }
}
const originalFetch = globalThis.fetch;
globalThis.fetch = async () => ({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)});
const flush = async () => { for (let i=0;i<8;i++) await Promise.resolve(); };
const priorAudioCtor = globalThis.Audio;
class FakeHtmlAudio {
  constructor(src) { this.src=src; this.duration=10; this.currentTime=0; this.readyState=1; this.paused=true; this.volume=1; }
  play() { this.paused=false; return Promise.resolve(); }
  pause() { this.paused=true; }
}
class MediaElementContext extends FakeContext {
  createMediaElementSource() { return { connect() {}, disconnect() {} }; }
}
globalThis.Audio = FakeHtmlAudio;
const pitchSafe = new WebAudioManager(false, MediaElementContext);
pitchSafe.load({id:'slow-ending',audio:{volume:1,effects:[{src:'ending-caption.mp3',at:0,trimStart:.25,playbackRate:.85,preservePitch:true,playbackGain:2,kind:'voice'}]}});
const pitchSafeTrack = pitchSafe.tracks[0], pitchSafeAudio = pitchSafe.fallbacks.get('ending-caption.mp3');
assert.equal(pitchSafeTrack.htmlFallback,true,'pitch-preserved narration uses a media element through the shared Web Audio bus');
assert.equal(pitchSafeAudio.audio.playbackRate,.85);
assert.equal(pitchSafeAudio.audio.preservesPitch,true);
pitchSafe.unlock(); pitchSafe.update(0,true,false,1,{voice:1});
assert.equal(pitchSafeAudio.audio.currentTime,.25,'pitch-preserved HTML fallback skips the opening inhale at playback');
assert.equal(pitchSafeAudio.gainNode.gain.value,2,'the slowed HTML-media voice still supports playback gain');
pitchSafe.stop();
if (priorAudioCtor === undefined) delete globalThis.Audio; else globalThis.Audio = priorAudioCtor;
const trimmedVoice = new WebAudioManager(false, FakeContext);
trimmedVoice.load({id:'trimmed-opening',audio:{effects:[{src:'opening-part.mp3',at:0,trimStart:.35,kind:'voice'}]}});
await flush(); trimmedVoice.unlock(); trimmedVoice.update(0,true,false);
assert.equal(trimmedVoice.tracks[0].node.offset,.35,'Web Audio starts a narration after its playback-only inhale trim');
trimmedVoice.stop();
const audio = new WebAudioManager(false, FakeContext), ctx = audio.context;
const scene = (id, vol=.2) => ({id,audio:{music:{src:'song.mp3',loop:true,continuity:'song',volume:vol},effects:[{src:'message.wav',at:2,volume:.7}]}});
audio.load(scene('one')); await flush();
audio.update(1,true,false); assert.equal(ctx.created.length,0, '音频在用户解锁前不得开始');
audio.unlock(); audio.update(1,true,false); assert.equal(ctx.created.length,1); const bg=audio.tracks[0].node; assert.equal(bg.loop,true);
audio.update(2.2,true,false); assert.equal(ctx.created.length,2); const effect=audio.tracks[1].node; assert.ok(effect.started);
audio.update(3,false,false); assert.ok(bg.stopped && effect.stopped, '暂停停止所有源');
ctx.currentTime=4; audio.update(3,true,false); assert.equal(ctx.created.length,4, '继续时按照时间重建音源');
const resumed=audio.tracks[0].node;ctx.currentTime=5; audio.load(scene('two',.1)); assert.equal(audio.tracks[0].node,resumed, '相邻画面持续同一音轨');
audio.update(0,true,false); assert.equal(audio.tracks[0].node,resumed);
audio.update(1,true,true); assert.equal(audio.tracks[0].node,null, '黑场静音');
audio.update(2,true,false,1,{music:0,effects:1}); assert.equal(audio.tracks[0].currentVolume,0);
audio.load({id:'third',audio:{music:{src:'other.mp3',continuity:'other',loop:true,volume:.2}}}); await flush();
assert.ok(audio.retiring.length>0, '切换背景音保留短暂淡出'); ctx.currentTime += 2; audio.update(3,true,false); audio.update(3,true,false); ctx.currentTime += 2.5; audio.update(3,true,false); assert.equal(audio.retiring.length,0);
audio.stop(); assert.equal(audio.tracks.length,0);
// 还在下载时切换到相邻画面：共享对象收到解码结果，不能永久静音。
const delayed = new WebAudioManager(false, FakeContext); delayed.load(scene('a')); const first=delayed.tracks[0]; delayed.load(scene('b')); await flush();
assert.equal(delayed.tracks[0],first); assert.ok(delayed.tracks[0].buffer); delayed.unlock(); delayed.update(1,true,false); assert.ok(delayed.tracks[0].node);
delayed.stop();
// A short sound effect that finishes decoding just after its cue should still play from its start.
const fetchBeforeLateEffect = globalThis.fetch;
let releaseLateEffect;
globalThis.fetch = async () => {
  await new Promise(resolve => { releaseLateEffect = resolve; });
  return {ok:true,arrayBuffer:async()=>new ArrayBuffer(1)};
};
const lateEffect = new WebAudioManager(false, FakeContext);
lateEffect.load({id:'late-effect',audio:{effects:[{src:'assets/audio/sfx/late-beep.wav',at:2,volume:1,kind:'effects'}]}});
lateEffect.unlock(); lateEffect.update(2.1,true,false);
assert.equal(lateEffect.tracks[0].node,null,'the cue waits while its buffer is loading');
releaseLateEffect(); await new Promise(resolve => setTimeout(resolve,0)); await flush();
assert.ok(lateEffect.tracks[0].buffer,'the effect buffer resolves');
lateEffect.update(2.35,true,false);
assert.ok(lateEffect.tracks[0].node,'the effect still starts after decode completes');
assert.equal(lateEffect.tracks[0].node.offset,0,'the short effect plays from its attack rather than seeking into the tail');
lateEffect.stop(); globalThis.fetch = fetchBeforeLateEffect;
// If the next theme is still downloading, keep the outgoing theme audible until
// the replacement has actually started, then begin the configured crossfade.
const fetchBeforeBridge = globalThis.fetch;
let releaseIncoming;
globalThis.fetch = async src => {
  if (src === 'incoming-theme.mp3') await new Promise(resolve => { releaseIncoming = resolve; });
  return {ok:true,arrayBuffer:async()=>new ArrayBuffer(1)};
};
const bridge = new WebAudioManager(false, FakeContext);
const theme = (id, src) => ({id,audio:{music:{src,loop:true,continuity:id,volume:.5,crossfadeDuration:1.2}}});
bridge.load(theme('outgoing-theme', 'outgoing-theme.mp3')); await flush();
bridge.unlock(); bridge.update(0,true,false);
const outgoingNode = bridge.tracks[0].node, outgoingGain = bridge.tracks[0].gain;
bridge.load(theme('incoming-theme', 'incoming-theme.mp3'));
assert.equal(bridge.retiring.length,1);
assert.equal(bridge.retiring[0].waitingFor,bridge.tracks[0]);
bridge.context.currentTime = 5; bridge.update(0,true,false);
assert.ok(!outgoingNode.stopped, 'outgoing music remains active while the next buffer loads');
assert.ok(Math.abs(outgoingGain.gain.value - .5) < .001, 'outgoing music is not faded to silence before replacement');
releaseIncoming(); await new Promise(resolve => setTimeout(resolve,0)); await flush(); bridge.update(0,true,false);
assert.ok(bridge.tracks[0].node, 'the incoming theme starts as soon as decoding completes');
assert.equal(bridge.tracks[0].currentVolume,0,'incoming track waits at silence until the matched crossfade begins');
bridge.update(0,true,false);
assert.equal(bridge.retiring[0].waitingFor,null, 'crossfade starts only after incoming playback begins');
assert.equal(bridge.tracks[0].currentVolume,0,'both tracks begin the crossfade together from the replacement onset');
bridge.context.currentTime = 5.6; bridge.update(0,true,false);
assert.ok(Math.abs(outgoingGain.gain.value - .25) < .01, 'outgoing theme fades from the actual replacement start');
assert.ok(Math.abs(bridge.tracks[0].currentVolume - .25) < .01, 'incoming theme rises smoothly in sync with outgoing fade');
bridge.context.currentTime = 6.3; bridge.update(0,true,false);
assert.equal(bridge.retiring.length,0); bridge.stop(); globalThis.fetch = fetchBeforeBridge;
// The unchanged source remains unboosted unless the user slider or explicit playback match requests gain.
const loudMusic = new WebAudioManager(false, FakeContext);
loudMusic.load({id:'loud-music',audio:{music:{src:'loud-song.mp3',loop:true,volume:3}}}); await flush();
loudMusic.unlock(); loudMusic.update(1,true,false,1,{music:1});
assert.equal(loudMusic.tracks[0].currentVolume,1, 'legacy per-track values above unity are still capped');
assert.equal(loudMusic.tracks[0].compressor,undefined, 'music bypasses dynamics compression');
loudMusic.update(1,true,false,.25,{music:1});
assert.equal(loudMusic.tracks[0].currentVolume,.25,'global volume slider attenuates music without changing its source');
loudMusic.update(1,true,false,1.5,{music:1});
assert.equal(loudMusic.tracks[0].currentVolume,1.5,'the new slider mapping can boost unchanged source playback above unity');
assert.equal(loudMusic.context.compressorCount,1, 'one final-stage peak guard protects the summed mix');
assert.equal(loudMusic.context.lastCompressor.threshold.value,-1, 'the peak guard only engages near full scale');
assert.equal(loudMusic.context.lastCompressor.ratio.value,20, 'the limiter uses a high ratio only for over-threshold peaks');
assert.equal(loudMusic.context.lastCompressor.attack.value,.003, 'the peak guard responds quickly to transients');
loudMusic.stop();
const slowVoice = new WebAudioManager(false, FakeContext);
slowVoice.load({id:'slow-voice',audio:{effects:[{src:'slow.mp3',at:0,volume:1,kind:'voice',playbackRate:.96}]}}); await flush();
slowVoice.unlock(); slowVoice.update(0,true,false);
const slowTrack = slowVoice.tracks[0];
assert.equal(slowTrack.node.playbackRate.value,.96,'speech reads 4% slower');
assert.equal(slowTrack.compressor,undefined,'original voice recording bypasses dynamics processing');
assert.equal(slowTrack.gain.gain.value,1,'original voice recording uses unity playback gain');
slowVoice.context.currentTime = 5;
assert.ok(Math.abs(slowVoice.position(slowTrack) - 4.8) < .001,'timeline tracks the slowed audio source accurately');
slowVoice.stop();
const breathSoftened = new WebAudioManager(false, FakeContext);
breathSoftened.load({id:'soft-opening',audio:{effects:[{src:'breath-soften-web.mp3',at:0,volume:1,kind:'voice',volumeEnvelope:[{at:0,gain:0},{at:.08,gain:.16},{at:.4,gain:.16},{at:.6,gain:1}]}]}});
await flush(); breathSoftened.unlock(); breathSoftened.update(.1,true,false);
assert.ok(Math.abs(breathSoftened.tracks[0].currentVolume-.16)<.001,'Web Audio applies the soft inhale attenuation without seeking or trimming');
breathSoftened.update(.5,true,false);
assert.ok(Math.abs(breathSoftened.tracks[0].currentVolume-.58)<.01,'Web Audio smoothly restores full narration level');
breathSoftened.update(.6,true,false);
assert.equal(breathSoftened.tracks[0].currentVolume,1,'Web Audio leaves the rest of the take unchanged');
breathSoftened.stop();
const matchedQuestion = new WebAudioManager(false, FakeContext);
matchedQuestion.load({id:'opening',audio:{volume:1,effects:[{src:'opening-part2.mp3',at:0,volume:1,playbackGain:5.4,kind:'voice'}]}}); await flush();
matchedQuestion.unlock(); matchedQuestion.update(0,true,false,1,{voice:1});
assert.equal(matchedQuestion.tracks[0].currentVolume,5.4,'quieter generated narration gets playback-only gain to match the preceding clip');
assert.equal(matchedQuestion.tracks[0].compressor,undefined,'loudness matching does not compress or rewrite the generated asset');
matchedQuestion.update(0,true,false,2.5,{voice:1});
assert.equal(matchedQuestion.tracks[0].currentVolume,13.5,'the user still has room to raise the matched voice from the 40% baseline');
matchedQuestion.stop();
const louderCall = new WebAudioManager(false, FakeContext);
louderCall.load({id:'family-call',audio:{volume:.7,effects:[{src:'Music/passaway.mp4',at:7,volume:4,kind:'voice'}]}}); await flush();
louderCall.unlock(); louderCall.update(7,true,false);
assert.equal(louderCall.tracks[0].currentVolume,.7,'legacy track gain above unity cannot alter an uploaded source, but the scene trim remains');
louderCall.stop();
// If a track decodes after its scene has begun, its fade still starts at its actual playback onset.
const lateFade = new WebAudioManager(false, FakeContext);
lateFade.load({id:'late-fade',audio:{music:{src:'late-song.mp3',loop:true,continuity:'late-song',volume:.3,fadeIn:3,crossfadeDuration:3}}}); await flush();
lateFade.unlock(); lateFade.context.currentTime = 30; lateFade.update(30,true,false);
assert.ok(Math.abs(lateFade.tracks[0].currentVolume - .105) < .001,'late-decoded music starts audibly instead of from silence');
lateFade.context.currentTime = 31; lateFade.update(31,true,false);
assert.ok(lateFade.tracks[0].currentVolume > .16 && lateFade.tracks[0].currentVolume < .18,'late-decoded music continues its fade from the audible start');
lateFade.load({id:'next-theme',audio:{music:{src:'next-song.mp3',loop:true,continuity:'next-song',volume:.3,fadeIn:3,crossfadeDuration:3}}});
assert.equal(lateFade.retiring[0].duration,3,'outgoing music shares the longer crossfade');
lateFade.stop();
const closingFade = new WebAudioManager(false, FakeContext);
closingFade.load({id:'closing-blackout',audio:{music:{src:'closing-theme.mp3',loop:true,volume:.8,end:8,fadeOut:8}}}); await flush();
closingFade.unlock(); closingFade.update(0,true,false);
assert.equal(closingFade.tracks[0].currentVolume,.8,'blackout begins at the same full music gain');
closingFade.update(4,true,false);
assert.ok(Math.abs(closingFade.tracks[0].currentVolume-.4)<.001,'music is halfway faded at the middle of the black scene');
closingFade.update(8,true,false);
assert.equal(closingFade.tracks[0].node,null,'music stops after the full eight-second fade');
closingFade.stop();
const replayWeb = new WebAudioManager(false, FakeContext);
const replayScene = {id:'prelude',audio:{effects:[{src:'prelude-replay.mp3',at:3,kind:'voice'}]}};
replayWeb.load(replayScene); await flush(); replayWeb.unlock(); replayWeb.update(3,true,false);
const firstNode = replayWeb.tracks[0].node;
assert.ok(firstNode,'first prelude playback starts');
replayWeb.load(replayScene);
assert.equal(firstNode.stopped,true,'same-scene replay stops the old Web Audio source');
assert.equal(replayWeb.retiring.length,0,'same-scene replay discards any retiring audio');
await flush(); replayWeb.update(0,true,false);
assert.equal(replayWeb.tracks[0].node,null,'replay observes the opening cue delay from time zero');
replayWeb.update(3,true,false);
assert.ok(replayWeb.tracks[0].node,'replayed prelude starts again at its cue');
assert.equal(replayWeb.tracks[0].node.offset,0,'replayed prelude starts from the beginning of the recording');
replayWeb.stop();
globalThis.fetch = originalFetch;
console.log('Web Audio 解锁、分轨、暂停黑场、连续播放、切换淡化及延迟解码测试通过。');
// iOS 兼容手势：在 resume 的同时启动一个静音缓冲，不能产生可闻提示声。
class IOSContext extends FakeContext { constructor() { super(); this.sampleRate=48000; } createBuffer(channels, frames, rate) { return {duration:frames/rate}; } }
const ios = new WebAudioManager(false, IOSContext); ios.unlock();
assert.equal(ios.context.state, 'running'); assert.equal(ios.context.created.length,1); assert.ok(ios.context.created[0].started); assert.ok(ios.context.created[0].buffer.duration < .001);
const muted = new WebAudioManager(true, IOSContext); muted.unlock(); assert.equal(muted.context,null);
console.log('iOS 静音解锁手势与预览静音测试通过。');
