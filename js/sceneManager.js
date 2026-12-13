import { scenes } from '../scenes/index.js?v=act7-prayer-bottom-sentences13';
export { scenes };
const KEY = 'alone-in-christmas-state-v6';
const CHANNEL = 'alone-in-christmas-v6';
const initial = () => ({ index: -1, elapsed: 0, playing: false, black: false, muted: false, volume: 1, musicVolume: 1, effectsVolume: 1, voiceVolume: 1, sceneAudio: {}, audioOutput: 'stage', updatedAt: Date.now(), revision: 0 });
export const UNITY_SLIDER_PERCENT = 40;
export const MAX_SLIDER_GAIN = 2.5;
export const MAX_SCENE_VOICE_PERCENT = 400;
export const MAX_SCENE_VOICE_GAIN = 20;
const clamp = (value, min, max, fallback = 1) => Math.max(min, Math.min(max, Number.isFinite(Number(value)) ? Number(value) : fallback));
export function sliderPercentToGain(value, maxGain = MAX_SLIDER_GAIN, maxPercent = 100) {
  const percent = clamp(value, 0, maxPercent);
  if (percent <= UNITY_SLIDER_PERCENT) return percent / UNITY_SLIDER_PERCENT;
  return 1 + (percent - UNITY_SLIDER_PERCENT) / (maxPercent - UNITY_SLIDER_PERCENT) * (maxGain - 1);
}
export function gainToSliderPercent(value, maxGain = MAX_SLIDER_GAIN, maxPercent = 100) {
  const gain = clamp(value, 0, maxGain);
  if (gain <= 1) return gain * UNITY_SLIDER_PERCENT;
  return UNITY_SLIDER_PERCENT + (gain - 1) / (maxGain - 1) * (maxPercent - UNITY_SLIDER_PERCENT);
}
const storedGain = (value, maxGain = MAX_SLIDER_GAIN) => clamp(value, 0, maxGain);
export function sceneAudioLevels(state, scene) {
  const saved = scene?.id ? state.sceneAudio?.[scene.id] : null;
  return {
    music: storedGain(state.musicVolume ?? 1) * storedGain(saved?.music ?? 1),
    effects: storedGain(state.effectsVolume ?? 1),
    voice: storedGain(state.voiceVolume ?? 1) * storedGain(saved?.voice ?? 1, MAX_SCENE_VOICE_GAIN)
  };
}
export function elapsed(state, now = Date.now()) {
  return Math.max(0, state.elapsed + (state.playing ? (now - state.updatedAt) / 1000 : 0));
}
export class SceneManager {
  constructor() {
    this.state = this.read() || initial();
    this.listeners = new Set();
    try { this.channel = new BroadcastChannel(CHANNEL); this.channel.onmessage = e => this.receive(e.data); } catch (_) { /* storage events are the fallback */ }
    window.addEventListener('storage', e => { if (e.key === KEY && e.newValue) { try { this.receive(JSON.parse(e.newValue)); } catch (_) {} } });
  }
  read() {
    try {
      const value = JSON.parse(localStorage.getItem(KEY));
      return value && typeof value.index === 'number'
        ? { ...initial(), ...value, sceneAudio: value.sceneAudio && typeof value.sceneAudio === 'object' ? value.sceneAudio : {} }
        : null;
    } catch (_) { return null; }
  }
  receive(value) { if (!value || typeof value.revision !== 'number' || value.revision <= this.state.revision) return; this.state = value; this.notify(); }
  notify() { this.listeners.forEach(fn => fn(this.state)); }
  subscribe(fn) { this.listeners.add(fn); fn(this.state); return () => this.listeners.delete(fn); }
  update(patch) {
    const latest = this.read();
    if (latest && latest.revision > this.state.revision) this.state = latest;
    const now = Date.now();
    this.state = { ...this.state, elapsed: elapsed(this.state, now), ...patch, updatedAt: now, revision: Math.max(now, this.state.revision + 1) };
    try { localStorage.setItem(KEY, JSON.stringify(this.state)); } catch (_) {}
    this.channel?.postMessage(this.state); this.notify();
  }
  go(index) { if (index < -1 || index > scenes.length) return; this.update({ index, elapsed: 0, playing: index >= 0 && index < scenes.length, black: false, runId: (this.state.runId || 0) + 1 }); }
  next() { this.go(Math.min(this.state.index + 1, scenes.length)); }
  previous() { if (this.state.index > 0) this.go(this.state.index - 1); }
  restart() { if (this.state.index >= 0 && this.state.index < scenes.length) this.go(this.state.index); }
  togglePlay() { if (this.state.index >= 0 && this.state.index < scenes.length) this.update({ playing: !this.state.playing }); }
  toggleMute() { this.update({ muted: !this.state.muted }); }
  setVolume(value) { this.update({ volume: sliderPercentToGain(value) }); }
  setGroupVolume(group, value) {
    if (!['music', 'effects', 'voice'].includes(group)) return;
    this.update({ [group + 'Volume']: sliderPercentToGain(value) });
  }
  setSceneGroupVolume(group, value, index = this.state.index) {
    if (!['music', 'voice'].includes(group) || !Number.isInteger(index) || index < 0 || index >= scenes.length) return;
    const sceneId = scenes[index].id;
    const maxGain = group === 'voice' ? MAX_SCENE_VOICE_GAIN : MAX_SLIDER_GAIN;
    const maxPercent = group === 'voice' ? MAX_SCENE_VOICE_PERCENT : 100;
    const sceneAudio = { ...(this.state.sceneAudio || {}), [sceneId]: { ...(this.state.sceneAudio?.[sceneId] || {}), [group]: sliderPercentToGain(value, maxGain, maxPercent) } };
    this.update({ sceneAudio });
  }
  setAudioOutput(output) { if (output === 'stage' || output === 'operator') this.update({ audioOutput: output }); }
  toggleBlack() { this.update({ black: !this.state.black }); }
}
