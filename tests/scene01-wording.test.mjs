import assert from 'node:assert/strict';
import { scenes } from '../scenes/index.js';

const scene = scenes.find(item => item.id === 'no-one-to-talk');
assert.ok(scene, 'the Act One loneliness caption scene is loaded');
assert.equal(scene.caption, '想找个人说话，却不知道自己可以找谁。');

console.log('第一幕孤独字幕用语已验证。');
