import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { scenes } from '../scenes/index.js';
for (const scene of scenes) {
  if (scene.id === 'opening-narration') assert.equal(scene.audio?.music, null);
  else assert.ok(scene.audio?.music?.loop, `${scene.id} 缺少可持续音乐`);
  assert.ok(scene.audio.summary, `${scene.id} 缺少音频提示`);
  for (const track of [scene.audio.music, ...(scene.audio.ambience || []), ...(scene.audio.effects || [])].filter(Boolean)) {
    assert.ok(existsSync(track.src), `${scene.id}: 缺少 ${track.src}`);
    if (track.kind === 'voice') {
      assert.equal(track.volume, 1, `${scene.id}: source recording keeps unity gain`);
      if (scene.id === 'ending' && track.src === 'assets/audio/ending-caption-narration.mp3') {
        assert.equal(track.playbackRate, .85, 'generated finale narration reads slower');
        assert.equal(track.preservePitch, true, 'generated finale narration keeps its pitch');
      } else if (scene.id === 'opening-narration' && track.src.startsWith('assets/audio/opening-narration-')) {
        assert.equal(track.playbackRate, .85, 'the prelude recordings play at 85% speed');
        assert.equal(track.preservePitch, true, 'the slower prelude recordings keep their pitch');
      } else assert.equal(track.playbackRate, undefined, `${scene.id}: uploaded recordings retain native speed`);
    }
    if (track === scene.audio.music) {
      assert.equal(track.volume, 1, `${scene.id}: source music stays at unity gain`);
      assert.ok(track.fadeIn >= 2.4, `${scene.id} music fades in smoothly`);
      assert.equal(track.crossfadeDuration, 1.2, `${scene.id} music crossfades quickly so the incoming scene reaches full volume sooner`);
    }
    const maxTrackVolume = 1;
    assert.ok((track.volume ?? 1) >= 0 && (track.volume ?? 1) <= maxTrackVolume);
    assert.ok((track.at ?? 0) < scene.duration);
  }
}
const revisedVoiceSources = scenes.flatMap(scene => scene.audio.effects || [])
  .filter(track => track.kind === 'voice' && track.src.includes('Revised'))
  .map(track => track.src).sort();
assert.deepEqual(revisedVoiceSources, [
  'Music/Christmas Recording 1 Revised.mp4',
  'Music/Christmas Recording 13 Revised.mp4',
  'Music/Christmas Recording 3 Revised.mp4',
  'Music/Christmas Recording 5 Revised.mp4',
  'Music/Christmas Recording 8 Revised.mp4'
].sort(), 'keep the uploaded revised takes selected for the show');
for (const [id, key] of [['alarm-work', 'notifications'], ['friends-whatsapp', 'messages']]) {
  const scene = scenes.find(s => s.id === id);
  assert.deepEqual(scene.audio.effects.filter(e => e.name === '手机讯息').map(e => e.at), scene[key].map(n => n.at));
}
const prologue = scenes[0];
assert.equal(prologue.id, 'opening-narration');
assert.equal(prologue.audio.music, null);
assert.equal(prologue.audio.effects.length, 2);
assert.equal(scenes.find(s=>s.id==='prayer').audio.effects.filter(e=>e.kind==='voice').length, 5);
console.log('21 个画面音频配置、素材、讯息同步及序幕旁白测试通过。');
