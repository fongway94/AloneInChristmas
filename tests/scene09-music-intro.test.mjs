import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { scenes } from '../scenes/index.js';

const scene = scenes.find(item => item.id === 'friends-arrive');
assert.ok(scene, 'Scene 9 friends-arrive exists');
assert.equal(scene.audio.music.at ?? 0, 0, 'music starts with the scene');
assert.equal(scene.audio.music.volume, 3, 'music receives a stronger 3x gain');
assert.equal(scene.audio.ambience[0].at, 3, 'street ambience waits for the music intro');
assert.deepEqual(
  scene.audio.effects.map(track => [track.src, track.at]),
  [
    ['Music/male8.mp4', 5],
    ['Music/Christmas Recording 13 Revised.mp4', 9],
    ['Music/Christmas Recording 14.mp4', 11.94],
    ['Music/male9.mp4', 19],
    ['Music/Christmas Recording 15.mp4', 24]
  ]
);
for (const track of [scene.audio.music, ...scene.audio.ambience, ...scene.audio.effects]) {
  assert.ok(existsSync(track.src), `missing scene 9 audio asset: ${track.src}`);
}
assert.equal(scene.duration, 29, 'duration leaves room for the delayed ending recording');
console.log('Scene 9 music intro, delayed dialogue, boosted music, and asset paths verified.');
