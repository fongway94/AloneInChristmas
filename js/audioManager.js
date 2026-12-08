// 舞台窗口播放音频；操作台内嵌预览始终静音。
import { envelopeGain } from './audioEnvelope.js?v=prelude-phone-smooth1';
export class AudioManager {
  constructor(muted = false) { this.muted = muted; this.scene = null; this.tracks = []; this.retiring = []; }
  // HTML Audio 後備路徑：以 fetch 預熱 HTTP 快取，讓 <audio> 元素切換時即時播放
  preload(sources) {
    for (const src of new Set(sources)) {
      if (!src) continue;
      fetch(src, { cache: 'force-cache' }).then(r => r.arrayBuffer()).catch(() => {});
    }
  }
  // 預載指定場景的全部音源（音樂＋環境＋音效/人聲）
  preloadScene(scene) {
    if (!scene?.audio) return;
    const cfg = scene.audio;
    this.preload([
      ...(cfg.music ? [cfg.music.src] : []),
      ...(cfg.ambience || []).map(item => item.src),
      ...(cfg.effects || []).map(item => item.src)
    ].filter(Boolean));
  }
  load(scene) {
    const oldScene = this.scene;
    const previous = this.tracks;
    this.scene = scene;
    if (this.muted || !scene?.audio) { this.stop(); return; }
    const config = scene.audio;
    const restarting = scene?.id != null && oldScene?.id === scene.id;
    if (restarting) {
      for (const track of previous) { track.audio.pause(); track.audio.src = ''; }
      for (const track of this.retiring) { track.audio.pause(); track.audio.src = ''; }
      this.retiring = [];
    }
    const entries = [
      ...(config.music ? [{ ...config.music, kind: 'music' }] : []),
      ...(config.ambience || []).map(item => ({ ...item, kind: 'effects' })),
      ...(config.effects || []).map(item => ({ ...item, kind: item.kind || 'effects' }))
    ].filter(item => item.src);
    const reused = new Set();
    this.tracks = entries.map(item => {
      // 相邻画面同一条持续音轨不中断；重播同一画面则重新开始。
      const prior = item.continuity && oldScene?.id !== scene.id
        ? previous.find(track => !reused.has(track) && track.src === item.src && track.continuity === item.continuity && track.kind === item.kind)
        : null;
      if (prior) {
        reused.add(prior);
        return { ...item, fadeIn: 0, audio: prior.audio, started: true, offset: prior.audio.currentTime || 0,
          fromVolume: prior.audio.volume, transitionAt: Date.now(), transitionDuration: (item.crossfadeDuration ?? 1.2) * 1000, cycle: 0 };
      }
      const audio = new Audio(item.src); audio.preload = 'auto'; audio.loop = !!item.loop && !item.repeatEvery;
      if (item.playbackRate) { audio.playbackRate = item.playbackRate; audio.preservesPitch = true; }
      return { ...item, audio, started: false, startedAt: null, offset: Math.max(0, item.trimStart ?? 0), cycle: -1 };
    });
    for (const track of previous) {
      if (reused.has(track)) continue;
      if (track.continuity && !track.audio.paused) {
        const nextTrack = this.tracks.find(item => item.kind === track.kind);
        const configuredNext = entries.find(item => item.kind === track.kind);
        const duration = (configuredNext?.crossfadeDuration ?? 2.4) * 1000;
        if (nextTrack) nextTrack.pendingCrossfade = true;
        this.retiring.push({ audio: track.audio, kind: track.kind, volume: track.audio.volume, startedAt: Date.now(), duration, waitingFor: nextTrack });
      } else { track.audio.pause(); track.audio.src = ''; }
    }
  }
  update(time, playing, black, masterVolume = 1, levels = {}, userGesture = false) {
    // 不同音乐／环境音切换时短暂交叉淡化，避免切画面时突然中断。
    this.retiring = this.retiring.filter(track => {
      if (!playing || black || levels[track.kind] === 0) { track.audio.pause(); track.audio.src = ''; return false; }
      if (track.waitingFor) {
        const incomingAudio = track.waitingFor.audio;
        const ready = !incomingAudio.paused && (typeof incomingAudio.readyState !== 'number' || incomingAudio.readyState >= 2);
        if (!ready) return true;
        track.startedAt = Date.now();
        track.waitingFor.pendingCrossfade = false;
        track.waitingFor.fromVolume = 0;
        track.waitingFor.transitionAt = track.startedAt;
        track.waitingFor.transitionDuration = track.duration;
        track.waitingFor = null;
      }
      const remaining = Math.max(0, 1 - (Date.now() - track.startedAt) / track.duration);
      if (remaining <= 0) { track.audio.pause(); track.audio.src = ''; return false; }
      track.audio.volume = Math.max(0, Math.min(1, track.volume * remaining)); return true;
    });
    for (const track of this.tracks) {
      const a = track.audio, start = track.at || 0, end = track.end ?? Infinity;
      if (time < start || time >= end || black || !playing) { if (!a.paused) a.pause(); continue; }
      const rate = track.playbackRate > 0 ? track.playbackRate : 1;
      let target = (time - start) * rate + track.offset;
      if (track.repeatEvery) {
        const cycle = Math.floor(target / track.repeatEvery);
        target %= track.repeatEvery;
        if (cycle !== track.cycle) { track.cycle = cycle; track.started = false; }
      }
      if (track.src.includes('/sfx/') && !track.started && target > 0 && Number.isFinite(a.duration) && target < a.duration) {
        // A short effect that becomes ready just after its cue should play its attack, not a silent tail.
        target = 0;
      }
      if (Number.isFinite(a.duration) && a.duration > 0) {
        if (track.loop && !track.repeatEvery) target %= a.duration;
        else if (target >= a.duration) { if (!a.paused) a.pause(); continue; }
      }
      // 等媒体元数据就绪再定位；正在定位时勿逐帧重复设置，避免阻塞缓冲。
      if (!userGesture && typeof a.readyState === 'number' && a.readyState < 1) continue;
      // 有些本机服务器不支持 HTTP Range；不要不断定位到无法定位的位置，
      // 否则浏览器会反复从头缓冲，听起来像没有声音。
      const seekable = a.seekable;
      const canSeek = !seekable || Array.from({ length: seekable.length }, (_, i) => i)
        .some(i => target >= seekable.start(i) && target <= seekable.end(i));
      if (!track.started && !canSeek) track.started = true;
      if (canSeek && !a.seeking && (!track.started || Math.abs(a.currentTime - target) > 1.5) && (!track.lastSeek || Date.now() - track.lastSeek > 1000)) {
        if (track.loop && !track.repeatEvery) {
          // 循環音軌：同步 target 到實際播放位置，避免場景淡出/黑屏後因時間偏差被反覆 seek
          target = a.currentTime;
        }
        try { a.currentTime = target; track.lastSeek = Date.now(); track.started = true; } catch (_) {}
      }
      // Begin at a clearly audible level; continue the gentle fade without a silent lead-in.
      const fadeIn = track.pendingCrossfade ? 0 : track.fadeIn && !track.transitionAt
        ? .35 + .65 * Math.min(1, (Date.now() - (track.startedAt ?? Date.now())) / (track.fadeIn * 1000)) : 1;
      const fadeOut = track.fadeOut && Number.isFinite(end) ? Math.max(0, Math.min(1, (end - time) / track.fadeOut)) : 1;
      // 总音量、分组与本幕滑杆控制播放增益；原始媒体文件保持不变。
      const groupVolume = track.kind === 'music' ? (levels.music ?? 1)
        : track.kind === 'effects' ? (levels.effects ?? 1)
          : track.kind === 'voice' ? (levels.voice ?? 1) : 1;
      const sourceLevel = Math.min(1, Math.max(0, this.scene.audio.volume ?? 1))
        * Math.min(1, Math.max(0, track.volume ?? 1));
      const playbackGain = Math.max(0, track.playbackGain ?? 1);
      const envelope = envelopeGain(track.volumeEnvelope, Math.max(0, target - track.offset));
      let targetVolume = Math.min(16, Math.max(0, masterVolume * sourceLevel * playbackGain * groupVolume * fadeIn * fadeOut * envelope));
      if (targetVolume === 0) track.transitionAt = null;
      if (track.transitionAt) {
        const p = Math.min(1, (Date.now() - track.transitionAt) / (track.transitionDuration ?? 1200));
        targetVolume = track.fromVolume + (targetVolume - track.fromVolume) * p;
        if (p >= 1) track.transitionAt = null;
      }
      a.volume = Math.max(0, Math.min(1, targetVolume));
      // 用户触摸时同步调用 play()，以通过移动浏览器的用户手势限制。
      // 普通帧在被拒绝时最多每秒重试一次，不要每帧反复调用。
      if (a.paused && (userGesture || !track.lastPlayAttempt || Date.now() - track.lastPlayAttempt >= 1000)) {
        track.lastPlayAttempt = Date.now(); track.startedAt = track.lastPlayAttempt;
        try { a.play()?.catch(() => {}); } catch (_) { /* 浏览器可能限制自动播放 */ }
      }
    }
  }
  stop() {
    for (const track of [...this.tracks, ...this.retiring]) { track.audio.pause(); track.audio.src = ''; }
    this.tracks = []; this.retiring = [];
  }
}
