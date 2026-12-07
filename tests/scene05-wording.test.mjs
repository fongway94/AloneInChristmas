import assert from 'node:assert/strict';
import { scenes } from '../scenes/index.js';

const scene = scenes.find(item => item.id === 'get-ready-to-go');
assert.ok(scene, 'the fifth-act decision scene is loaded');
assert.equal(scene.caption, '唉。。。我出去透透气吧', 'the projected wording uses the requested line');

console.log('第五幕出门字幕用语已验证。');
