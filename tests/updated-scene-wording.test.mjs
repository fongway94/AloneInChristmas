import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { scenes } from '../scenes/index.js';

const crowd = scenes.find(scene => scene.id === 'crowd-scene');
assert.ok(crowd.caption.endsWith('仍然觉得自己孤独。'), 'Act Six caption ends with 孤独');
assert.ok(crowd.dialogues.at(-1).text.endsWith('也可以这么孤独。'), 'Act Six final spoken line uses the same wording');
assert.equal(crowd.background, 'assets/images/penang-festive-crowd-local.png', 'Act Six uses the lively pedestrian street background');
assert.ok(existsSync(crowd.background), 'the crowded street background is bundled');
assert.equal(crowd.crowdFrames.length, 4, 'Act Six uses four distinct crowd stills for a changing street');
assert.ok(crowd.crowdFrames.every(frame => existsSync(frame)), 'all Act Six crowd frames are bundled');
const testimony = scenes.find(scene => scene.id === 'testimony-talk');
assert.ok(testimony.caption.startsWith('你看着笑容的背后'), 'Act Eight uses the corrected caption wording');
const ending = scenes.find(scene => scene.id === 'ending');
assert.equal(ending.caption, '这个圣诞节，也许你仍在经历一段黑暗的日子。\n\n但有一道光，从未离开你。\n\n「人要称他的名为以马内利。」\n\n以马内利，就是「神与我们同在」。《马太福音》1:23\n\n所以，即使你觉得孤单，但耶稣也一直都在。\n\n不要放弃，耶稣爱你！');

console.log('第六幕、第八幕及谢幕字幕已验证。');
