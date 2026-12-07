import assert from 'node:assert/strict';
import { scenes } from '../scenes/index.js';

const grief = scenes.find(scene => scene.id === 'grief');
assert.ok(grief, 'the grief scene is loaded');
assert.equal(grief.caption, '有些事，再努力，也无法挽回。\n\n当所有不幸接踵而来，我当依靠谁？');

console.log('第三幕字幕用语已验证。');
