import assert from 'node:assert/strict';
import { notificationClock, socialPosition, phoneFocusIntervals, phoneFocusActive } from '../js/phoneTimeline.js';
import { scenes } from '../scenes/index.js';
const work = scenes.find(scene => scene.id === 'alarm-work');
const notes = work.notifications;
assert.equal(notificationClock(work.clock, notes, 0), '08:30');
for (const [i, note] of notes.entries()) {
  assert.equal(notificationClock(work.clock, notes, note.at), note.receivedAt);
  if (i) assert.ok(note.receivedAt > notes[i - 1].receivedAt);
}
const social = scenes.find(scene => scene.id === 'friends-photos');
assert.equal(socialPosition(social.posts, 3), 0);
assert.ok(socialPosition(social.posts, 7.1) > 0 && socialPosition(social.posts, 7.1) < 1);
assert.ok(socialPosition(social.posts, 7.55) > 0 && socialPosition(social.posts, 7.55) < 1);
assert.equal(socialPosition(social.posts, 8.2), 1);
assert.equal(socialPosition(social.posts, 14), 2);
assert.ok(social.posts.every((post, i, posts) => post.photo && post.caption && post.at < social.duration && (!i || post.at > posts[i - 1].at)));
const workFocus = phoneFocusIntervals(work);
assert.equal(workFocus.length, notes.length, 'each work notification gets its own gentle focus interval');
assert.equal(phoneFocusActive(workFocus, 9), true);
assert.equal(phoneFocusActive(workFocus, 10.86), false, 'the phone eases back out after the final closely spaced notification');
const chat = scenes.find(scene => scene.id === 'friends-whatsapp');
assert.equal(phoneFocusIntervals(chat).length, chat.messages.length, 'each group message triggers a short push-in');
const draft = scenes.find(scene => scene.id === 'unsent-draft');
assert.equal(phoneFocusActive(phoneFocusIntervals(draft), 3), true, 'typing receives a longer reading focus');
assert.equal(phoneFocusActive(phoneFocusIntervals(draft), 8), true, 'the deletion beat gets a separate push-in');
assert.equal(phoneFocusIntervals(scenes.find(scene => scene.id === 'family-call')).length, 1, 'incoming call has a brief focus cue');
console.log('手机讯息轻柔推近／拉远与时间轴测试通过。');
