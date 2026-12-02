import assert from 'node:assert/strict';
import { scenes } from '../scenes/index.js';

for (const id of ['bench-meeting', 'friends-whatsapp', 'friends-arrive', 'ending', 'ending-blackout']) {
  const scene = scenes.find(item => item.id === id);
  assert.equal(scene.audio.music.at, 0, `${id} music begins at scene time zero`);
  assert.equal(scene.audio.music.fadeIn, 3, `${id} music has a gentle three-second initial fade-in`);
  assert.equal(scene.audio.music.crossfadeDuration, 1.2, `${id} transitions to the next scene with a faster crossfade`);
}
const actTwoIds = ['alarm-work', 'bills', 'life-stops-for-no-one'];
for (const id of actTwoIds) {
  assert.equal(scenes.find(item => item.id === id).audio.music.volume, 1, `${id} music stays at unity source gain`);
}
console.log('Scene music start points, faster crossfades, and Second Act gain verified.');
