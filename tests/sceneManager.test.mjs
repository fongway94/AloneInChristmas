import assert from 'node:assert/strict';
// Minimal browser transport to exercise the localStorage fallback without BroadcastChannel.
const listeners = {};
globalThis.window = { addEventListener(type, fn) { (listeners[type] ||= []).push(fn); } };
const store = new Map();
globalThis.localStorage = {
  getItem(key) { return store.get(key) ?? null; },
  setItem(key, value) { store.set(key, value); for (const fn of listeners.storage || []) fn({ key, newValue: value }); }
};
globalThis.BroadcastChannel = undefined;
let now = 1000000; Date.now = () => now;
const { SceneManager, elapsed, scenes, sceneAudioLevels, sliderPercentToGain, gainToSliderPercent, MAX_SCENE_VOICE_GAIN, MAX_SCENE_VOICE_PERCENT } = await import('../js/sceneManager.js');
assert.equal(sliderPercentToGain(40), 1, '40% preserves the current unity playback level');
assert.equal(gainToSliderPercent(1), 40, 'existing unity settings remap to a visible 40% control position');
assert.equal(sliderPercentToGain(100), 2.5, 'the full-show slider provides additional playback gain');
assert.equal(sliderPercentToGain(40, MAX_SCENE_VOICE_GAIN, MAX_SCENE_VOICE_PERCENT), 1, 'the scene voice slider keeps its existing 40% unity baseline');
assert.ok(Math.abs(sliderPercentToGain(100, MAX_SCENE_VOICE_GAIN, MAX_SCENE_VOICE_PERCENT) - 4.1666666667) < 1e-8, 'the extended per-scene voice slider retains a smooth gain curve');
assert.ok(Math.abs(sliderPercentToGain(200, MAX_SCENE_VOICE_GAIN, MAX_SCENE_VOICE_PERCENT) - 9.4444444444) < 1e-8, '200% stays within the expanded voice range');
assert.equal(sliderPercentToGain(400, MAX_SCENE_VOICE_GAIN, MAX_SCENE_VOICE_PERCENT), 20, '400% reaches the expanded 20x per-scene voice gain');
assert.equal(gainToSliderPercent(20, MAX_SCENE_VOICE_GAIN, MAX_SCENE_VOICE_PERCENT), 400, 'the maximum saved scene gain maps back to the 400% slider endpoint');
assert.equal(gainToSliderPercent(.3), 12, 'legacy saved attenuation remains audible at its equivalent slider position');
assert.equal(new Set(scenes.map(s => s.act)).size, 10);
assert.equal(scenes.length, 21);
assert.equal(scenes[0].id, 'opening-narration');
assert.equal(scenes[0].type, 'opening');
assert.equal(scenes[0].background, '');
assert.ok(scenes.slice(1, -1).every(s => !s.background || s.background.startsWith('assets/images/')));
assert.ok(scenes.filter(s => /第六幕|第七幕|第八幕/.test(s.act)).length >= 4);
assert.equal(scenes.at(-2).motion.preset, 'embrace');
assert.equal(scenes.at(-2).background, 'assets/images/ending-embrace-hope.png');
assert.equal(scenes.at(-1).id, 'ending-blackout');
assert.equal(scenes.at(-1).type, 'blackout');
assert.equal(scenes.at(-1).background, '');
assert.equal(scenes.at(-1).motion.preset, 'none');
assert.equal(scenes.find(s => s.id === 'testimony-talk').motion.preset, 'bench');
assert.equal(scenes.find(s => s.id === 'friends-photos').posts.length, 3);
assert.deepEqual(scenes.find(s => s.id === 'alarm-work').notifications.map(n => n.receivedAt), ['08:35', '09:40', '11:15', '13:20', '14:50']);
assert.deepEqual(scenes.find(s => s.id === 'friends-whatsapp').messages.map(m => m.sender), ['朋友A', '朋友B', '朋友C', '朋友D']);
assert.ok(!scenes.some(s => s.id === 'encounter'));
assert.match(scenes.find(s => s.id === 'ending').caption, /不要放弃，耶稣爱你！/);
assert.equal(scenes.find(s => s.id === 'prayer').audio.effects[0].src, 'Music/male3.mp4');
assert.equal(new Set(scenes.map(s => s.id)).size, scenes.length);
for (const scene of scenes) {
  assert.ok(scene.title && scene.description && scene.cue && (scene.background != null) && scene.duration > 0);
  assert.ok(!scene.caption || scene.captionAt < scene.duration);
  assert.ok(!scene.notifications || scene.notifications.every((n, i, all) => n.at < scene.duration && (i === 0 || n.at >= all[i - 1].at)));
  assert.ok(!scene.messages || scene.messages.every((n, i, all) => n.at < scene.duration && (i === 0 || n.at >= all[i - 1].at)));
}
assert.match(scenes.find(s => s.id === 'ending').caption, /耶稣爱你/);
const operator = new SceneManager(), stage = new SceneManager();
assert.equal(stage.state.index, -1);
operator.next(); assert.equal(stage.state.index, 0); assert.equal(stage.state.playing, true);
operator.go(-1); assert.equal(stage.state.index, -1); assert.equal(stage.state.playing, false);
operator.next(); assert.equal(stage.state.index, 0); assert.equal(stage.state.playing, true);
now += 5500; assert.equal(elapsed(stage.state), 5.5);
operator.togglePlay(); assert.equal(stage.state.playing, false); now += 10000; assert.equal(elapsed(stage.state), 5.5);
operator.togglePlay(); now += 1000; assert.equal(elapsed(stage.state), 6.5);
operator.toggleBlack(); assert.equal(stage.state.black, true); operator.toggleBlack(); assert.equal(stage.state.black, false);
operator.setAudioOutput('operator'); assert.equal(stage.state.audioOutput, 'operator'); operator.setAudioOutput('stage'); assert.equal(stage.state.audioOutput, 'stage');
operator.setGroupVolume('music', 40); assert.equal(stage.state.musicVolume, 1); operator.setGroupVolume('voice', 40); assert.equal(stage.state.voiceVolume, 1);
operator.setSceneGroupVolume('music', 60); operator.setSceneGroupVolume('voice', 400);
assert.deepEqual(stage.state.sceneAudio[scenes[0].id], { music: 1.5, voice: 20 }, 'current scene mixes sync and persist independently');
assert.deepEqual(sceneAudioLevels(stage.state, scenes[0]), { music: 1.5, effects: 1, voice: 20 }, 'per-scene voice can boost to 20x while 40% remains unity');
operator.go(1); assert.deepEqual(sceneAudioLevels(stage.state, scenes[1]), { music: 1, effects: 1, voice: 1 }, 'other scenes keep their own default levels');
operator.go(0); assert.deepEqual(sceneAudioLevels(stage.state, scenes[0]), { music: 1.5, effects: 1, voice: 20 }, 'returning to a scene restores its saved levels');
operator.toggleMute(); assert.equal(stage.state.muted, true); operator.setVolume(40); assert.equal(stage.state.volume, 1); operator.setVolume(100); assert.equal(stage.state.volume, 2.5); operator.toggleMute();
operator.restart(); assert.equal(elapsed(stage.state), 0);
now += (scenes[0].duration + 10) * 1000; assert.equal(stage.state.index, 0); // completion never auto-advances
operator.togglePlay(); const held = elapsed(stage.state); assert.equal(stage.state.playing, false); now += 10000; assert.equal(elapsed(stage.state), held);
operator.togglePlay(); assert.equal(stage.state.playing, true);
operator.next(); assert.equal(stage.state.index, 1);
operator.go(scenes.length - 2); now += (scenes.at(-2).duration + 10) * 1000; assert.equal(stage.state.index, scenes.length - 2);
operator.next(); assert.equal(stage.state.index, scenes.length - 1); assert.equal(stage.state.playing, true, 'the black-screen outro is an active manual scene');
now += (scenes.at(-1).duration + 1) * 1000; assert.equal(stage.state.index, scenes.length - 1, 'blackout waits for the operator after the fade');
operator.next(); assert.equal(stage.state.index, scenes.length); assert.equal(stage.state.playing, false);
operator.previous(); assert.equal(stage.state.index, scenes.length - 1); assert.equal(elapsed(stage.state), 0);
console.log('场景状态、暂停、重播、黑屏、结束保持及存储事件同步测试通过。');
