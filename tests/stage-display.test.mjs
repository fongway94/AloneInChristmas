import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const stage = readFileSync(new URL('../js/stageDisplay.js', import.meta.url), 'utf8');
const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

assert.match(stage, /scene\?\.synthTune/, 'standby and end states must not dereference a missing scene during initial subscription');
assert.match(stage, /key === 'arrowright'\) manager\.next\(\)/, 'right arrow advances from the stage window');
assert.match(stage, /key === 'arrowleft'\) manager\.previous\(\)/, 'left arrow goes back from the stage window');
assert.match(stage, /showFullscreenPrompt\(\);\s*document\.addEventListener\('fullscreenchange'/, 'fullscreen fallback must be visible without waiting for browser auto-fullscreen');
assert.match(stage, /fullscreenPrompt\.addEventListener\('click'/, 'the visible fallback must request fullscreen from a user gesture');
assert.match(index, /stageDisplay\.js\?v=music-crossfade-fast1/, 'deploy a cache-busted stage module so hosted pages receive the standby fix');
console.log('Stage standby startup, scene navigation, fullscreen fallback, and deployment cache-busting verified.');
