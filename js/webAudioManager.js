import { envelopeGain } from './audioEnvelope.js?v=prelude-phone-smooth1';
// Web Audio 將短音效、音乐与人声统一混音。用户只需在输出页面互动一次；
// 后续画面无需为每个新音轨重新取得浏览器自动播放权限。
// 若某首 MP3 无法被 Web Audio API 解码，会自动回退为 HTML Audio（<audio>）播放，
// 并在控制台与状态里记录错误，方便排查。
export class WebAudioManager {
  constructor(muted = false, Context = globalThis.AudioContext || globalThis.webkitAudioContext) {
    this.muted = muted;
    this.context = muted || !Context ? null : new Context();
    this.masterGain = null; this.limiter = null;
    if (this.context) {
      this.masterGain = this.context.createGain();
      if (typeof this.context.createDynamicsCompressor === 'function') {
        this.limiter = this.context.createDynamicsCompressor();
        this.limiter.threshold.value = -1;
        this.limiter.knee.value = 0;
        this.limiter.ratio.value = 20;
        this.limiter.attack.value = .003;
        this.limiter.release.value = .12;
        this.masterGain.connect(this.limiter);
        this.limiter.connect(this.context.destination);
      } else this.masterGain.connect(this.context.destination);
    }
    this.scene = null; this.tracks = []; this.retiring = []; this.cache = new Map();
    this.preloadedAt = new Map(); // src -> 最近預載時間戳，避免 load() 誤淘汰剛預載的下一場景資源
    this.failed = new Set(); this.lastState = { playing: false, black: true };
    this.fallbacks = new Map(); // src -> HTML Audio 后备音轨（Web Audio 解码失败时使用）
  }
  unlock() {
    // 此方法须在 click / pointerdown 事件处理器内同步调用。
    if (!this.context) return;
    try {
      // 某些 iOS 版本还需要在同一手势里启动一个极短的静音缓冲。
      if (this.context.state !== 'running' && this.context.createBuffer) {
        const source = this.context.createBufferSource();
        source.buffer = this.context.createBuffer(1, 1, this.context.sampleRate);
        source.connect(this.context.destination); source.onended = () => source.disconnect(); source.start(0);
      }
      this.context.resume().catch(() => {});
    } catch (_) { /* 稍后可重新点击 */ }
  }
  preload(sources) { if (!this.context) return; const now = Date.now(); for (const src of new Set(sources)) { if (!src) continue; this.preloadedAt.set(src, now); this.getBuffer(src); } }
  // 預載指定場景的全部音源（音樂＋環境＋音效/人聲），用於下一場景提前解碼，避免切換時延遲
  preloadScene(scene) {
    if (!this.context || !scene?.audio) return;
    const cfg = scene.audio;
    const sources = [
      ...(cfg.music ? [cfg.music.src] : []),
      ...(cfg.ambience || []).map(item => item.src),
      ...(cfg.effects || []).filter(item => !item.preservePitch).map(item => item.src)
    ].filter(Boolean);
    this.preload(sources);
  }
  getBuffer(src) {
    if (!this.cache.has(src)) {
      const promise = fetch(src).then(response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.arrayBuffer();
      }).then(data => this.context.decodeAudioData(data)).then(buffer => { this.failed.delete(src); return buffer; }).catch(err => { this.failed.add(src); this.cache.delete(src); console.warn('[AloneInChristmas] 音频加载/解码失败：' + src, err); return null; });
      this.cache.set(src, promise);
    }
    return this.cache.get(src);
  }
  makeFallback(item) {
    const audio = new Audio(item.src);
    audio.preload = 'auto';
    audio.loop = !!item.loop && !item.repeatEvery;
    if (item.playbackRate) { audio.playbackRate = item.playbackRate; audio.preservesPitch = true; }
    const fallback = { ...item, audio, started: false, lastPlayAttempt: 0, startedAt: null, fromVolume: 0, transitionAt: null, transitionDuration: (item.crossfadeDuration ?? 1.2) * 1000, gainNode: null };
    if (this.context && this.masterGain && typeof this.context.createMediaElementSource === 'function') {
      try {
        fallback.mediaSource = this.context.createMediaElementSource(audio);
        fallback.gainNode = this.context.createGain();
        fallback.mediaSource.connect(fallback.gainNode);
        fallback.gainNode.connect(this.masterGain);
      } catch (_) { fallback.gainNode = null; }
    }
    return fallback;
  }
  disposeFallback(fallback) {
    fallback.audio.pause(); fallback.audio.src = '';
    try { fallback.mediaSource?.disconnect(); fallback.gainNode?.disconnect(); } catch (_) {}
  }
  load(scene) {
    const oldScene = this.scene, previous = this.tracks;
    this.scene = scene;
    if (!this.context || !scene?.audio) { this.stop(); return; }
    const config = scene.audio;
    const restarting = scene?.id != null && oldScene?.id === scene.id;
    if (restarting) {
      for (const track of previous) this.stopTrack(track);
      for (const item of this.retiring) this.stopTrack(item.track);
      for (const fallback of this.fallbacks.values()) this.disposeFallback(fallback);
      this.retiring = [];
      this.fallbacks.clear();
    }
    const entries = [
      ...(config.music ? [{ ...config.music, kind: 'music' }] : []),
      ...(config.ambience || []).map(item => ({ ...item, kind: 'effects' })),
      ...(config.effects || []).map(item => ({ ...item, kind: item.kind || 'effects' }))
    ].filter(item => item.src);
    // 只淘汰非當前場景的長音訊（音樂/環境）：解碼後的長音樂會占用較多手機記憶體。
    // 短音效與人聲（sfx、錄音、TTS 語音）體積小，保留快取以便切換時即時播放；
    // 下一場景的音樂由 preloadScene() 在 load() 之後預載，不會被此處淘汰。
    const activeSources = new Set(entries.map(item => item.src));
    const isLongAudio = src => {
      if (src.includes('Christmas Recording') || src.includes('/sfx/') || src.includes('voice-')) return false;
      return src.includes('/music/') || src.includes('/ambience/') || src.startsWith('Music/');
    };
    const now = Date.now();
    for (const src of this.cache.keys()) {
      if (activeSources.has(src) || !isLongAudio(src)) continue;
      // 剛預載（60 秒內）的資源不淘汰，確保下一場景切換時即時播放
      if (now - (this.preloadedAt.get(src) || 0) < 60000) continue;
      this.cache.delete(src);
    }
    // 清理不再使用的 HTML Audio 後備
    for (const src of this.fallbacks.keys()) if (!activeSources.has(src)) { this.disposeFallback(this.fallbacks.get(src)); this.fallbacks.delete(src); }
    const reused = new Set();
    this.tracks = entries.map(item => {
      const prior = item.continuity && oldScene?.id !== scene.id
        ? previous.find(track => !reused.has(track) && track.src === item.src && track.continuity === item.continuity && track.kind === item.kind) : null;
      if (prior) {
        reused.add(prior);
        const offset = prior.node ? this.position(prior) : (prior.lastTarget ?? prior.offset ?? 0);
        const fromVolume = prior.currentVolume || 0;
        Object.assign(prior, item, {
          fadeIn: 0, offset, lastTarget: offset, fromVolume,
          transitionAt: this.context.currentTime, transitionDuration: item.crossfadeDuration ?? 1.2
        });
        return prior;
      }
      const track = { ...item, offset: Math.max(0, item.trimStart ?? 0), buffer: null, node: null, gain: null, cycle: -1, ended: false, lastTarget: Math.max(0, item.trimStart ?? 0), currentVolume: 0 };
      if (item.preservePitch) {
        track.htmlFallback = true;
        this.fallbacks.set(item.src, this.makeFallback(item));
      } else this.getBuffer(item.src).then(buffer => { track.buffer = buffer; });
      return track;
    });
    for (const track of previous) {
      if (reused.has(track)) continue;
      if (track.continuity && track.node) {
        const nextTrack = entries.find(item => item.kind === track.kind);
        const incomingTrack = this.tracks.find(item => item.kind === track.kind);
        const duration = nextTrack?.crossfadeDuration ?? 2.4;
        if (incomingTrack) incomingTrack.pendingCrossfade = true;
        this.retiring.push({
          track, startedAt: this.context.currentTime, volume: track.currentVolume, duration,
          // Keep outgoing audio audible until replacement playback is actually ready.
          waitingFor: incomingTrack
        });
      } else this.stopTrack(track);
    }
  }
  position(track) {
    const rate = track.playbackRate > 0 ? track.playbackRate : 1;
    return track.node ? track.startOffset + Math.max(0, this.context.currentTime - track.startedAt) * rate : track.lastTarget;
  }
  stopTrack(track) {
    if (!track.node) return;
    track.node.onended = null;
    try { track.node.stop(); } catch (_) {}
    try { track.node.disconnect(); track.gain.disconnect(); } catch (_) {}
    track.node = null; track.gain = null;
  }
  startTrack(track, target) {
    const node = this.context.createBufferSource(), gain = this.context.createGain();
    node.buffer = track.buffer; node.loop = !!track.loop && !track.repeatEvery;
    if (track.playbackRate > 0 && node.playbackRate) node.playbackRate.value = track.playbackRate;
    node.connect(gain);
    // Keep each source asset untouched; all tracks share a transparent final peak guard.
    gain.connect(this.masterGain || this.context.destination);
    track.node = node; track.gain = gain; track.startedAt = this.context.currentTime; track.startOffset = target;
    gain.gain.setValueAtTime(0, this.context.currentTime);
    node.onended = () => { if (track.node === node) { track.node = null; track.gain = null; track.ended = true; try { node.disconnect(); gain.disconnect(); } catch (_) {} } };
    try { node.start(0, target); track.hasStarted = true; } catch (_) { this.stopTrack(track); }
  }
  update(time, playing, black, masterVolume = 1, levels = {}) {
    this.lastState = { playing, black, masterVolume, levels };
    if (!this.context) return;
    const ctx = this.context;
    this.retiring = this.retiring.filter(item => {
      if (!playing || black || levels[item.track.kind] === 0) { this.stopTrack(item.track); return false; }
      if (item.waitingFor) {
        const incoming = item.waitingFor;
        const fallback = incoming.htmlFallback && this.fallbacks.get(incoming.src);
        const fallbackReady = fallback && !fallback.audio.paused
          && (typeof fallback.audio.readyState !== 'number' || fallback.audio.readyState >= 2);
        if (!incoming.node && !fallbackReady) return true;
        item.startedAt = ctx.currentTime;
        item.waitingFor = null;
        incoming.pendingCrossfade = false;
        incoming.fromVolume = 0;
        incoming.transitionAt = ctx.currentTime;
        incoming.transitionDuration = item.duration;
        if (fallbackReady) {
          fallback.pendingCrossfade = false; fallback.fromVolume = 0;
          fallback.transitionAt = Date.now(); fallback.transitionDuration = item.duration * 1000;
        }
      }
      const remaining = Math.max(0, 1 - (ctx.currentTime - item.startedAt) / item.duration);
      if (remaining <= 0) { this.stopTrack(item.track); return false; }
      if (item.track.gain) item.track.gain.gain.setTargetAtTime(item.volume * remaining, ctx.currentTime, .02);
      return true;
    });
    // 将已解码失败且尚未建立后备的音轨切换到 HTML Audio
    for (const track of this.tracks) {
      if (track.htmlFallback) continue;
      if (!track.buffer && this.failed.has(track.src)) {
        track.htmlFallback = true;
        const fallback = this.makeFallback(track);
        fallback.pendingCrossfade = !!track.pendingCrossfade;
        this.fallbacks.set(track.src, fallback);
        console.warn('[AloneInChristmas] 已启用 HTML Audio 后备播放：' + track.src);
      }
    }
    for (const track of this.tracks) {
      if (track.htmlFallback) continue; // 由下方 HTML Audio 逻辑驱动
      const start = track.at || 0, end = track.end ?? Infinity;
      if (time < start || time >= end || black || !playing) { this.stopTrack(track); continue; }
      const rate = track.playbackRate > 0 ? track.playbackRate : 1;
      let target = (time - start) * rate + track.offset;
      if (track.repeatEvery) {
        const cycle = Math.floor(target / track.repeatEvery); target %= track.repeatEvery;
        if (cycle !== track.cycle) { this.stopTrack(track); track.cycle = cycle; track.ended = false; }
      }
      track.lastTarget = target;
      if (!track.buffer) continue; // 仍在载入，或已切后备
      if (track.src.includes('/sfx/') && !track.hasStarted && target > 0 && target < track.buffer.duration) {
        // If a short SFX finishes decoding just after its cue, play it from the start
        // instead of seeking into its tail; stale effects beyond their duration stay skipped.
        target = 0;
      }
      if (track.loop && !track.repeatEvery) target %= track.buffer.duration;
      else if (target >= track.buffer.duration) { this.stopTrack(track); continue; }
      if (ctx.state !== 'running') { this.stopTrack(track); continue; }
      if (track.node) {
        if (track.loop && !track.repeatEvery) {
          // 循環音軌始終保持播放，不因時間偏差（場景淡出/黑屏後）而停止
        } else {
          let actual = this.position(track);
          const delta = Math.abs(actual - target);
          if (delta > 1.5) this.stopTrack(track);
        }
      }
      if (!track.node && !track.ended) this.startTrack(track, target);
      // Start audibly right away, then finish the configured fade instead of rising from silence.
      const fadeIn = track.pendingCrossfade ? 0 : track.fadeIn && track.transitionAt == null
        ? .35 + .65 * Math.min(1, (ctx.currentTime - (track.startedAt ?? ctx.currentTime)) / track.fadeIn) : 1;
      const fadeOut = track.fadeOut && Number.isFinite(end) ? Math.max(0, Math.min(1, (end - time) / track.fadeOut)) : 1;
      // Slider levels and optional playbackGain adjust output only; the original media asset remains untouched.
      const groupVolume = track.kind === 'music' ? (levels.music ?? 1)
        : track.kind === 'effects' ? (levels.effects ?? 1)
          : track.kind === 'voice' ? (levels.voice ?? 1) : 1;
      const sourceLevel = Math.min(1, Math.max(0, this.scene.audio.volume ?? 1))
        * Math.min(1, Math.max(0, track.volume ?? 1));
      const playbackGain = Math.max(0, track.playbackGain ?? 1);
      const envelope = envelopeGain(track.volumeEnvelope, Math.max(0, target - track.offset));
      let volume = Math.min(32, Math.max(0, masterVolume * groupVolume * sourceLevel * playbackGain * fadeIn * fadeOut * envelope));
      if (volume === 0) track.transitionAt = null;
      if (track.transitionAt != null) {
        const p = Math.min(1, (ctx.currentTime - track.transitionAt) / (track.transitionDuration ?? 1.2));
        volume = track.fromVolume + (volume - track.fromVolume) * p;
        if (p >= 1) track.transitionAt = null;
      }
      // Sliders may boost the unchanged source above unity; cap extreme combinations to avoid runaway gain.
      track.currentVolume = Math.max(0, Math.min(32, volume));
      if (track.gain) track.gain.gain.setTargetAtTime(track.currentVolume, ctx.currentTime, .02);
    }
    // 驱动 HTML Audio 后备音轨
    for (const fb of this.fallbacks.values()) {
      const a = fb.audio;
      const start = fb.at || 0, end = fb.end ?? Infinity;
      if (time < start || time >= end || black || !playing) { if (!a.paused) a.pause(); continue; }
      const rate = fb.playbackRate > 0 ? fb.playbackRate : 1;
      let target = (time - start) * rate + (fb.offset ?? fb.trimStart ?? 0);
      if (fb.loop && !fb.repeatEvery) { const duration = Number.isFinite(a.duration) && a.duration > 0 ? a.duration : Infinity; if (duration !== Infinity) target %= duration; }
      else if (Number.isFinite(a.duration) && a.duration > 0 && target >= a.duration) { if (!a.paused) a.pause(); continue; }
      const ready = a.readyState >= 1;
      if (ready && !a.seeking && Number.isFinite(a.duration) && a.duration > 0
        && (((fb.offset ?? fb.trimStart ?? 0) > 0 && !fb.trimApplied) || Math.abs(a.currentTime - target) > 1.5)) {
        try { a.currentTime = target; fb.trimApplied = true; } catch (_) {}
      }
      const fadeIn = fb.pendingCrossfade ? 0 : fb.fadeIn && !fb.transitionAt
        ? Math.min(1, (Date.now() - (fb.startedAt ?? Date.now())) / (fb.fadeIn * 1000)) : 1;
      const group = levels[fb.kind] ?? 1;
      // 后备轨若可连接 Web Audio，同样经过峰值保护并支持滑杆增益。
      const sourceLevel = Math.min(1, Math.max(0, this.scene.audio.volume ?? 1)) * Math.min(1, Math.max(0, fb.volume ?? 1));
      const envelope = envelopeGain(fb.volumeEnvelope, Math.max(0, target - (fb.offset ?? fb.trimStart ?? 0)));
      let targetVolume = Math.min(32, Math.max(0, masterVolume * sourceLevel * (fb.playbackGain ?? 1) * group * fadeIn * envelope));
      if (fb.transitionAt) {
        const p = Math.min(1, (Date.now() - fb.transitionAt) / (fb.transitionDuration ?? 1200));
        targetVolume = fb.fromVolume + (targetVolume - fb.fromVolume) * p;
        if (p >= 1) fb.transitionAt = null;
      }
      if (fb.gainNode) {
        a.volume = 1;
        fb.gainNode.gain.setTargetAtTime(Math.min(32, targetVolume), ctx.currentTime, .02);
      } else a.volume = Math.max(0, Math.min(1, targetVolume));
      if (a.paused && (!fb.lastPlayAttempt || Date.now() - fb.lastPlayAttempt >= 1000)) {
        fb.lastPlayAttempt = Date.now(); fb.startedAt = fb.lastPlayAttempt;
        try { a.play()?.catch(() => {}); } catch (_) {}
      }
    }
  }
  status() {
    if (!this.context) return '不可用';
    if (this.lastState.black || !this.lastState.playing) return '等待播放';
    if (this.context.state !== 'running') return '需要点击输出页面启用声音';
    if (this.failed.size) {
      const failedList = [...this.failed].join(', ');
      return `部分音频已切 HTML Audio 后备播放：${failedList}`;
    }
    if (this.retiring.some(item => item.track.node && item.track.currentVolume > 0)) return '过渡音乐播放中，正在载入下一段';
    if (this.tracks.some(t => this.failed.has(t.src))) return '部分音频加载失败，请检查网络';
    if (this.tracks.some(t => t.node && t.currentVolume > 0)) return '音频播放中';
    if (this.tracks.some(t => t.node)) return '当前分轨音量为零';
    if ([...this.fallbacks.values()].some(fb => !fb.audio.paused && fb.audio.volume > 0)) return '音频播放中（HTML Audio 后备）';
    return '正在加载音频';
  }
  stop() {
    for (const track of this.tracks) this.stopTrack(track);
    for (const item of this.retiring) this.stopTrack(item.track);
    for (const fb of this.fallbacks.values()) this.disposeFallback(fb);
    this.tracks = []; this.retiring = []; this.fallbacks.clear();
  }
}
