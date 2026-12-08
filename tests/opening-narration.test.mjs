import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { scenes } from '../scenes/index.js';

const opening = scenes[0];
assert.equal(opening.id, 'opening-narration');
assert.equal(opening.type, 'opening');
assert.equal(opening.background, '', 'opening uses the black stage background');
assert.equal(opening.captionAt, 0);
assert.match(opening.caption, /当大家都在欢庆圣诞时/);
assert.match(opening.caption, /她……该怎么走下去呢？/);
assert.equal(opening.audio.music, null, 'opening narration has no background music');
const [first, question] = opening.audio.effects;
assert.equal(opening.duration, 29, 'the prelude has enough time to finish and breathe');
assert.equal(opening.captionAt, 0, 'the wording appears at the start of the prologue');
assert.equal(first.at, 3, 'narration starts three seconds after the wording appears');
assert.equal(first.trimStart, undefined, 'the full first recording plays from its beginning');
assert.equal(question.trimStart, undefined, 'the final question recording also keeps its complete opening');
assert.equal(first.playbackRate, undefined, 'the first prelude clip keeps its natural, unprocessed speed');
assert.equal(question.playbackRate, .85, 'the final question plays at 85% speed');
assert.deepEqual(first.volumeEnvelope, [
  { at: 0, gain: 0 }, { at: .08, gain: .16 }, { at: .4, gain: .16 }, { at: .6, gain: 1 }
], 'the opening breath is softened with a smooth playback-only envelope, without removing any samples');
assert.equal(question.preservePitch, true, 'the final question keeps its pitch while slowed');
assert.equal(first.volume, 1, 'the opening recording uses unity track gain');
assert.equal(question.volume, 1, 'the generated source file is not rewritten or assigned extra source gain');
assert.equal(question.playbackGain, 5.4, 'the quieter generated question is leveled to the preceding narration only at playback');
assert.ok(Math.abs(question.at - first.at - 14.915918 - 1) < .002, 'the final question follows a full one-second pause after the first clip plays at native speed');
assert.ok(existsSync(first.src));
assert.ok(existsSync(question.src));
assert.ok(opening.duration > question.at + 2.403265 / .85);
console.log('Black prologue, softened full-start narration, and one-second pause verified.');
