import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { scenes } from '../scenes/index.js';
for (const scene of scenes) {
  if (scene.id === 'opening-narration') assert.equal(scene.audio?.music, null);
  else assert.ok(scene.audio?.music?.loop, `${scene.id} 缺少可持续音乐`);
  assert.ok(scene.audio.summary, `${scene.id} 缺少音频提示`);
  for (const track of [scene.audio.music, ...(scene.audio.ambience || []), ...(scene.audio.effects || [])].filter(Boolean)) {
    assert.ok(existsSync(track.src), `${scene.id}: 缺少 ${track.src}`);
    if (track.kind === 'voice') {
      assert.equal(track.volume, 1, `${scene.id}: source recording keeps unity gain`);
      if (scene.id === 'ending' && track.src === 'Music/final scene recording.mp4') {
        assert.equal(track.playbackRate, undefined, 'the finale source recording plays at its original speed');
        assert.equal(track.trimStart, .35, 'the finale recording skips the opening inhale only at playback');
      } else if (scene.id === 'opening-narration' && track.src.endsWith('opening-narration-part1.mp3')) {
        assert.equal(track.playbackRate, undefined, 'the first prelude recording uses its natural speed');
        assert.ok(track.volumeEnvelope?.length >= 3, 'the full prelude recording softens its opening breath using playback-only gain');
      } else if (scene.id === 'opening-narration' && track.src.endsWith('opening-narration-part2.mp3')) {
        assert.equal(track.playbackRate, .85, 'the final prelude question matches the finale at 85% speed');
        assert.equal(track.preservePitch, true, 'the slower final question keeps its pitch');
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
const audioPlanSource = readFileSync(new URL('../scenes/audioPlan.js', import.meta.url), 'utf8');
for (const [, id] of audioPlanSource.matchAll(/scene\.id === '([^']+)'/g)) {
  assert.ok(scenes.some(scene => scene.id === id), `sound cue references missing scene id: ${id}`);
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
assert.equal(prologue.audio.effects.length, 1);
assert.equal(prologue.audio.effects[0].src, 'Music/Prelude.mp4');
assert.equal(scenes.find(s=>s.id==='prayer').audio.effects.filter(e=>e.kind==='voice').length, 5);
console.log('21 个画面音频配置、素材、讯息同步及序幕旁白测试通过。');
