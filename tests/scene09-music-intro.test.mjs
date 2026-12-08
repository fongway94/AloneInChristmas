import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { scenes } from '../scenes/index.js';

const scene = scenes.find(item => item.id === 'friends-arrive');
assert.ok(scene, 'Scene 9 friends-arrive exists');
assert.equal(scene.audio.music.at ?? 0, 0, 'music starts with the scene');
assert.equal(scene.audio.music.volume, 1, 'the source recording plays at unity gain without extra boost');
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
const ending = scenes.find(item => item.id === 'ending');
const blackout = scenes.find(item => item.id === 'ending-blackout');
assert.equal(ending.audio.music.volume, 1, 'final captions keep the same unity source level as friends arriving');
assert.equal(ending.audio.music.src, scene.audio.music.src, 'the hope theme continues through the final captions');
assert.equal(ending.audio.music.continuity, scene.audio.music.continuity, 'the track remains continuous from friends arriving into the captions');
assert.equal(ending.audio.music.end, undefined, 'the captions do not stop the music');
assert.equal(ending.audio.music.fadeOut, undefined, 'the captions do not start the fade-out');
const finalVoice = ending.audio.effects.find(track => track.src === 'Music/final scene recording.mp4');
assert.ok(finalVoice, 'the ending uses the exact requested final-scene recording');
assert.equal(finalVoice.at, 4, 'the recording starts four seconds after the scene begins');
assert.equal(finalVoice.trimStart, .35, 'the existing final-scene playback trim is preserved');
assert.equal(finalVoice.playbackRate, undefined, 'the original recording plays at its native speed');
assert.equal(finalVoice.volume, 1, 'the source recording uses unity track gain');
assert.ok(existsSync(finalVoice.src), 'the requested recording is present in the repository');
assert.equal(ending.duration, 42, 'the longer hope caption leaves room for the recording and reading time');
assert.equal(ending.captionPages.length, 6, 'the finale breaks the full message into large readable excerpts');
assert.equal(ending.captionPages.map(page => page.text).join('\n\n'), ending.caption, 'all original ending wording is retained across the large excerpts');
assert.equal(ending.captionPages[0].at, ending.captionAt, 'the first large excerpt appears at the original caption cue');
assert.ok(ending.captionPages.every((page, i, pages) => page.at < ending.duration && (!i || page.at > pages[i - 1].at)), 'large excerpts change in a timed sequence');
assert.ok(blackout, 'a dedicated pure-black scene follows the final caption');
assert.equal(blackout.type, 'blackout');
assert.equal(blackout.background, '');
assert.equal(blackout.audio.music.volume, ending.audio.music.volume, 'music level stays consistent into blackout');
assert.equal(blackout.audio.music.continuity, ending.audio.music.continuity, 'blackout continues the same running track');
assert.equal(blackout.audio.music.fadeOut, blackout.duration, 'fade-out starts only after entering blackout and lasts its full duration');
assert.equal(blackout.audio.music.end, blackout.duration, 'music stops after the blackout fade is complete');
assert.equal(ending.background, 'assets/images/ending-embrace-hope.png', 'ending uses the brighter white-robed hope image without a visible face');
assert.ok(existsSync(ending.background), 'the revised face-free ending image is bundled');
console.log('Scene 9 ending gain, final blackout, and timed music fade verified.');
