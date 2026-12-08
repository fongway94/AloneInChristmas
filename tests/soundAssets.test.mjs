import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { scenes } from '../scenes/index.js';

const soundEffects = ['message', 'alarm', 'phone-ring', 'firework'];
for (const name of soundEffects) {
  const b = readFileSync(`assets/audio/sfx/${name}-v2.wav`);
  assert.equal(b.toString('ascii', 0, 4), 'RIFF'); assert.equal(b.toString('ascii', 8, 12), 'WAVE');
  const fmt = b.indexOf('fmt '), data = b.indexOf('data');
  assert.ok(fmt >= 0 && data >= 0, `${name}: 缺少 WAV 段`);
  assert.equal(b.readUInt16LE(fmt + 8), 1, `${name}: 应为 PCM`);
  assert.equal(b.readUInt16LE(fmt + 22), 16, `${name}: 应为 16 位`);
  const length = b.readUInt32LE(data + 4); let peak = 0, sum = 0;
  for (let i = data + 8; i < data + 8 + length; i += 2) { const v = b.readInt16LE(i) / 32768; peak = Math.max(peak, Math.abs(v)); sum += v * v; }
  assert.ok(peak < .96, `${name}: 峰值不得削波`); assert.ok(Math.sqrt(sum / (length / 2)) > .025, `${name}: 声音过弱`);
}
const activeSfx = new Set(scenes.flatMap(scene => scene.audio.effects || [])
  .map(track => track.src).filter(src => src.includes('/sfx/')));
assert.deepEqual([...activeSfx].sort(), soundEffects.map(name => `assets/audio/sfx/${name}-v2.wav`).sort(),
  'all four local SFX assets must be referenced by at least one active scene');
const effectTracks = id => scenes.find(scene => scene.id === id).audio.effects;
const alarmTracks = effectTracks('alarm-work');
assert.equal(alarmTracks.filter(track => track.name === '闹钟').length, 1, 'the alarm has one active cue');
assert.equal(alarmTracks.filter(track => track.name === '手机讯息').length, 5, 'every work message has a beep cue');
assert.ok(alarmTracks.filter(track => track.name === '手机讯息').every(track => track.volume >= .7));
const workRing = alarmTracks.find(track => track.name === '闹钟');
const workRingWav = readFileSync(workRing.src);
const ringData = workRingWav.indexOf('data');
const ringDuration = workRingWav.readUInt32LE(ringData + 4) / workRingWav.readUInt32LE(28);
const firstWorkMessage = alarmTracks.find(track => track.name === '手机讯息');
assert.ok(firstWorkMessage.at - workRing.at >= ringDuration + 1.9
  && firstWorkMessage.at - workRing.at <= ringDuration + 2.1,
'first work message follows the ring end by approximately two seconds');
const chatTracks = effectTracks('friends-whatsapp').filter(track => track.name === '手机讯息');
assert.equal(chatTracks.length, 4, 'each WhatsApp message has a beep cue');
assert.ok(chatTracks.every(track => track.volume >= .7));
assert.equal(effectTracks('family-call').find(track => track.name === '电话铃声')?.at, 5, 'the family call ring is scheduled');
const fireworks = effectTracks('window-fireworks').filter(track => track.name === '烟花');
assert.deepEqual(fireworks.map(track => track.at), [0, 1.8, 4.9]);
assert.ok(fireworks.every(track => track.repeatEvery === 11 && track.volume >= .5), 'window fireworks repeat on the cue schedule');
console.log('讯息、闹钟、来电及烟花音效文件与所有主动触发点均已验证。');
