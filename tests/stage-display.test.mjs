import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const stage = readFileSync(new URL('../js/stageDisplay.js', import.meta.url), 'utf8');
const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../css/stage.css', import.meta.url), 'utf8');
const operator = readFileSync(new URL('../js/operatorController.js', import.meta.url), 'utf8');
const operatorHtml = readFileSync(new URL('../operator.html', import.meta.url), 'utf8');

assert.match(stage, /scene\?\.synthTune/, 'standby and end states must not dereference a missing scene during initial subscription');
assert.match(stage, /key === 'arrowright'\) manager\.next\(\)/, 'right arrow advances from the stage window');
assert.match(stage, /key === 'arrowleft'\) manager\.previous\(\)/, 'left arrow goes back from the stage window');
assert.match(stage, /showFullscreenPrompt\(\);\s*document\.addEventListener\('fullscreenchange'/, 'fullscreen fallback must be visible without waiting for browser auto-fullscreen');
assert.match(stage, /fullscreenPrompt\.addEventListener\('click'/, 'the visible fallback must request fullscreen from a user gesture');
assert.match(stage, /stage-readable/, 'phone, chat, and typing text gets a large projection duplicate');
assert.match(index, /id="stage"[^>]*tabindex="0"/, 'the stage is keyboard-focusable');
assert.match(stage, /root\.focus\(\{ preventScroll: true \}\)/, 'a stage click focuses the display for a presentation remote');
assert.match(stage, /if \(!stageHadFocusOnPointerDown\)[\s\S]*?return;/, 'the first focus click does not accidentally advance the scene');
assert.match(stage, /document\.addEventListener\('keydown',[\s\S]*?\}, true\)/, 'stage arrow keys are handled in capture phase and prevent browser scrolling');
assert.match(operator, /document\.addEventListener\('keydown',[\s\S]*?\}, true\)/, 'remote arrow keys are also caught by the operator window');
assert.match(styles, /stage-readable-message\{font-size:5\.1cqh/, 'projected phone message has large lettering');
assert.match(index, /stageDisplay\.js\?v=scene-audio-mix1/, 'deploy updated stage module');
assert.match(index, /stage\.css\?v=scene-audio-mix1/, 'deploy updated large-text styles');
assert.match(operatorHtml, /id="scene-music-volume"[^>]*step="0\.1"/, 'operator has 10% scene-specific music adjustments');
assert.match(operatorHtml, /id="scene-voice-volume"[^>]*step="0\.1"/, 'operator has 10% scene-specific voice adjustments');
assert.match(operator, /setSceneGroupVolume\(group, event\.target\.value\)/, 'scene settings are saved via the shared show state');
assert.match(operator, /sceneAudioLevels\(state, scene\)/, 'operator output applies the stored per-scene mix');
assert.match(stage, /sceneAudioLevels\(state, scene\)/, 'stage output applies synced per-scene levels');
console.log('Stage navigation, projector typography, readable phone text, and cache-busting verified.');
