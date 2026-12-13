import { SceneManager, scenes, elapsed, sceneAudioLevels, gainToSliderPercent, MAX_SCENE_VOICE_GAIN, MAX_SCENE_VOICE_PERCENT } from './sceneManager.js?v=act7-prayer-bottom-sentences13';
import { createAudioManager } from './createAudioManager.js?v=prelude-phone-smooth1';
import { draftTextLength } from './phoneTimeline.js?v=prelude-phone-smooth1';
import { playTypingClick } from './typingSound.js?v=audio-reliability1';
const manager = new SceneManager();
const localAudio = createAudioManager();
let localIndex = null, localRun = null, localSelected = false, remoteSound = null;
try { const channel = new BroadcastChannel('alone-in-christmas-audio-status'); channel.onmessage = event => { remoteSound = event.data; }; } catch (_) {}
const $ = id => document.getElementById(id);
const pad = n => String(Math.floor(n)).padStart(2, '0');
const format = seconds => `${pad(seconds / 60)}:${pad(seconds % 60)}`;
$('scene-count').textContent = pad(scenes.length); $('total-heading').textContent = pad(scenes.length);
const standby = document.createElement('button'); standby.className = 'scene-item standby-item'; standby.dataset.sceneIndex = '-1';
const standbyNumber = document.createElement('span'); standbyNumber.className = 'number'; standbyNumber.textContent = '—';
const standbyText = document.createElement('span'); const standbyTitle = document.createElement('strong'); standbyTitle.textContent = '待命';
const standbySubtitle = document.createElement('small'); standbySubtitle.textContent = '舞台就绪 · 点击后再开始序幕'; standbyText.append(standbyTitle, standbySubtitle);
const standbyMarker = document.createElement('span'); standbyMarker.className = 'scene-state'; standbyMarker.textContent = '●';
standby.append(standbyNumber, standbyText, standbyMarker); standby.addEventListener('click', () => manager.go(-1)); $('scene-list').append(standby);
let lastAct = '';
scenes.forEach((scene, index) => {
  if (scene.act !== lastAct) { const heading = document.createElement('div'); heading.className = 'act-heading'; heading.textContent = scene.act; $('scene-list').append(heading); lastAct = scene.act; }
  const button = document.createElement('button'); button.className = 'scene-item'; button.dataset.sceneIndex = String(index);
  const number = document.createElement('span'); number.className = 'number'; number.textContent = pad(index + 1);
  const text = document.createElement('span'); const title = document.createElement('strong'); title.textContent = scene.title;
  const subtitle = document.createElement('small'); subtitle.textContent = scene.subtitle; text.append(title, subtitle);
  const marker = document.createElement('span'); marker.className = 'scene-state'; marker.textContent = '●'; button.append(number, text, marker);
  button.addEventListener('click', () => manager.go(index)); $('scene-list').append(button);
  const option = document.createElement('option'); option.value = String(index); option.textContent = `${pad(index + 1)} · ${scene.act} · ${scene.title}`; $('cue-select').append(option);
});
$('cue-select').addEventListener('change', event => { const index = Number(event.target.value); if (index >= -1) manager.go(index); });
$('next').addEventListener('click', () => manager.next());
$('previous').addEventListener('click', () => manager.previous());
$('restart').addEventListener('click', () => manager.restart());
$('play').addEventListener('click', () => manager.togglePlay());
$('black').addEventListener('click', () => manager.toggleBlack());
$('audio-toggle').addEventListener('click', () => manager.toggleMute());
$('audio-volume').addEventListener('input', event => manager.setVolume(Number(event.target.value)));
for (const group of ['music', 'effects', 'voice']) $(group + '-volume').addEventListener('input', event => manager.setGroupVolume(group, event.target.value));
for (const group of ['music', 'voice']) $('scene-' + group + '-volume').addEventListener('input', event => manager.setSceneGroupVolume(group, event.target.value));
// 只播放一次本机提示音，方便在手机上核对效果音量；演出音轨仍由舞台播放。
let testSound;
$('test-sfx').addEventListener('click', () => {
  const status = $('test-sfx-status');
  const level = state.muted ? 0 : (state.volume ?? 1) * (state.effectsVolume ?? 1) * .70;
  if (level <= 0) { status.textContent = '请先解除静音并调高总音量和音效音量。'; return; }
  if (!testSound) { testSound = new Audio('assets/audio/sfx/message-v2.wav'); testSound.preload = 'auto'; }
  testSound.pause();
  try { testSound.currentTime = 0; } catch (_) {}
  testSound.volume = Math.min(1, level); status.textContent = '正在播放，请确认是否听到提示音。';
  try { testSound.play().catch(() => { status.textContent = '浏览器未能播放，请检查媒体音量和网站声音权限。'; }); }
  catch (_) { status.textContent = '浏览器未能播放，请检查媒体音量和网站声音权限。'; }
});
$('output-stage').addEventListener('click', () => manager.setAudioOutput('stage'));
$('output-operator').addEventListener('click', () => {
  manager.setAudioOutput('operator');
  // resume() 必须直接在用户点击时调用，不能等到动画帧。
  localAudio.unlock?.();
  localAudio.preload?.(scenes.flatMap(scene => {
    const cfg = scene.audio; if (!cfg) return [];
    return [...(cfg.music ? [cfg.music.src] : []), ...(cfg.ambience || []).map(item => item.src), ...(cfg.effects || []).filter(track => !track.preservePitch).map(track => track.src)];
  }).filter(Boolean));
  const scene = scenes[state.index], time = scene ? elapsed(state) : 0;
  const faded = scene?.fadeAt != null && time >= scene.fadeAt + scene.fadeDuration;
  localAudio.update(time, state.playing && !faded, state.black || state.muted, state.volume ?? 1,
    sceneAudioLevels(state, scene), true);
});
let stageWindow = null;
function setStageWindowOpen(isOpen) {
  $('open-stage-label').textContent = isOpen ? '关闭舞台画面' : '打开舞台画面';
  $('open-stage').querySelector('[aria-hidden="true"]').textContent = isOpen ? '×' : '↗';
  $('open-stage').setAttribute('aria-pressed', String(isOpen));
}
$('open-stage').addEventListener('click', async () => {
  if (stageWindow && !stageWindow.closed) {
    stageWindow.close(); stageWindow = null; setStageWindowOpen(false); return;
  }
  // Open synchronously in the click gesture so popup blockers allow it; then use the
  // Window Management API, when permitted, to move it to an attached secondary display.
  let screensPromise = Promise.resolve(null);
  try {
    if (typeof window.getScreenDetails === 'function') screensPromise = window.getScreenDetails().catch(() => null);
  } catch (_) {}
  const win = window.open('index.html?fullscreen=1', 'christmas-stage', 'popup=yes');
  if (!win) { alert('无法开启舞台视窗，请允许浏览器开启弹出视窗后重试。'); return; }
  stageWindow = win; setStageWindowOpen(true);
  const details = await screensPromise;
  if (win.closed) { stageWindow = null; setStageWindowOpen(false); return; }
  const target = details?.screens?.find(display => display !== details.currentScreen)
    || details?.screens?.find(display => !display.isPrimary)
    || details?.currentScreen || window.screen;
  const left = target.availLeft ?? target.left ?? 0;
  const top = target.availTop ?? target.top ?? 0;
  const width = target.availWidth ?? target.width ?? window.screen.availWidth;
  const height = target.availHeight ?? target.height ?? window.screen.availHeight;
  try { win.moveTo(left, top); win.resizeTo(width, height); win.focus(); } catch (_) {}
});
window.setInterval(() => {
  if (stageWindow?.closed) { stageWindow = null; setStageWindowOpen(false); }
}, 500);
document.addEventListener('keydown', event => {
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
  const key = event.key.toLowerCase();
  if (['arrowright','arrowleft',' ','b','r','f'].includes(key)) event.preventDefault();
  if (key === 'arrowright' || key === ' ') manager.next();
  else if (key === 'arrowleft') manager.previous();
  else if (key === 'b') manager.toggleBlack();
  else if (key === 'r') manager.restart();
  else if (key === 'f') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); }
}, true);
let state; manager.subscribe(value => {
  state = value;
  const selected = value.audioOutput === 'operator';
  if (selected && (!localSelected || localIndex !== value.index || localRun !== value.runId)) {
    localIndex = value.index; localRun = value.runId; localAudio.load(scenes[value.index]);
  } else if (!selected && localSelected) localAudio.stop();
  localSelected = selected;
});
let lastUpcomingIndex = null, lastLocalDraftLen = 0;
function renderUpcoming(index) {
  if (lastUpcomingIndex === index) return;
  lastUpcomingIndex = index;
  const upcoming = scenes[index + 1];
  const image = $('upcoming-image');
  if (!upcoming) {
    image.style.backgroundImage = 'radial-gradient(ellipse at 70% 35%, #303a32, #0c100e 70%)';
    image.setAttribute('aria-label', '演出结束预览');
    $('upcoming-act').textContent = index >= scenes.length ? '演出结束' : '已是最后画面';
    $('upcoming-title').textContent = '黑场保持';
    $('upcoming-subtitle').textContent = '当前演出没有更多画面。';
    $('upcoming-cue').textContent = '最后一幕完成后，下一次推进将进入黑场。';
    return;
  }
  image.style.backgroundImage = upcoming.background
    ? `url(${JSON.stringify(upcoming.background)})`
    : 'radial-gradient(ellipse at 50% 45%, #262b28, #000 72%)';
  image.setAttribute('aria-label', `${upcoming.act}：${upcoming.title}`);
  $('upcoming-act').textContent = upcoming.act;
  $('upcoming-title').textContent = upcoming.title;
  $('upcoming-subtitle').textContent = upcoming.subtitle || upcoming.description;
  $('upcoming-cue').textContent = upcoming.description || upcoming.cue || '依照演员动作手动推进。';
}
function render() {
  const scene = scenes[state.index], selected = scene || scenes[0];
  renderUpcoming(state.index);
  const time = scene ? Math.min(elapsed(state), scene.duration) : 0;
  $('current-heading').textContent = pad(scene ? state.index + 1 : 0);
  $('current-title').textContent = scene ? `${scene.act} · ${scene.title}` : state.index >= scenes.length ? '演出结束' : '等待开始';
  $('preview-wait').hidden = state.index !== -1 || state.black;
  $('elapsed').textContent = format(time); $('duration').textContent = format(selected?.duration || 0);
  $('progress').style.width = `${selected ? time / selected.duration * 100 : 0}%`;
  $('status-text').textContent = state.black ? '手动黑场中' : !scene ? (state.index >= scenes.length ? '演出结束 · 黑场保持中' : '准备就绪') : !state.playing ? '已暂停' : time >= scene.duration ? (scene.fadeAt != null ? '黑场保持中 · 等待推进' : '环境动态持续 · 等待推进') : '动画播放中';
  $('play').querySelector('strong').textContent = scene && state.playing ? '暂停' : '播放';
  $('play').querySelector('span').textContent = scene && state.playing ? 'Ⅱ' : '▶';
  const localOutput = state.audioOutput === 'operator';
  $('output-stage').classList.toggle('active', !localOutput);
  $('output-operator').classList.toggle('active', localOutput);
  const rawTime = scene ? elapsed(state) : 0;
  const faded = scene?.fadeAt != null && rawTime >= scene.fadeAt + scene.fadeDuration;
  // 音樂不應因黑屏（state.black）而中斷；只有暫停/靜音才停止音軌。
  if (localOutput) localAudio.update(rawTime, !!scene && state.playing, state.muted, state.volume ?? 1,
    sceneAudioLevels(state, scene));
  const draftLen = scene?.type === 'draft' ? draftTextLength(scene, rawTime) : 0;
  if (localOutput && scene?.type === 'draft' && state.playing && !state.muted && draftLen !== lastLocalDraftLen) {
    const typingVolume = (state.volume ?? 1) * (scene.audio.volume ?? 1) * sceneAudioLevels(state, scene).effects;
    playTypingClick(localAudio, typingVolume);
  }
  lastLocalDraftLen = draftLen;
  if (state.muted || (state.volume ?? 1) === 0) $('output-status').textContent = '全部声音已静音，或总音量为零。';
  else if (localOutput) $('output-status').textContent = '本操作台：' + (localAudio.status?.() || '已选择；如无声音，请再次点击本操作台播放。');
  else $('output-status').textContent = remoteSound && Date.now() - remoteSound.at < 5000
    ? '舞台窗口：' + remoteSound.status : '请打开舞台窗口，并在舞台页面点击或轻触一次。';
  $('audio-toggle').textContent = state.muted ? '全部声音：静音' : '全部声音：开启';
  const masterPosition = gainToSliderPercent(state.volume ?? 1);
  $('audio-volume').value = masterPosition; $('audio-volume-value').value = `${Math.round(masterPosition)}%`;
  for (const group of ['music', 'effects', 'voice']) {
    const position = gainToSliderPercent(state[group + 'Volume'] ?? 1);
    $(group + '-volume').value = position; $(`${group}-volume-value`).value = `${Math.round(position)}%`;
  }
  const sceneMix = scene ? state.sceneAudio?.[scene.id] || {} : {};
  $('scene-audio-mix').hidden = !scene;
  if (scene) {
    $('scene-audio-heading').textContent = `${scene.act} · ${scene.title}：独立音量`;
    for (const group of ['music', 'voice']) {
      const position = gainToSliderPercent(sceneMix[group] ?? 1,
        group === 'voice' ? MAX_SCENE_VOICE_GAIN : undefined,
        group === 'voice' ? MAX_SCENE_VOICE_PERCENT : undefined);
      $(`scene-${group}-volume`).value = position; $(`scene-${group}-volume-value`).value = `${Math.round(position)}%`;
    }
  }
  $('black').classList.toggle('active', state.black); $('black').querySelector('strong').textContent = state.black ? '解除黑场' : '黑场';
  $('previous').disabled = state.index <= 0; $('next').disabled = state.index >= scenes.length;
  $('cue-act').textContent = selected?.act || ''; $('scene-description').textContent = selected?.description || ''; $('operator-cue').textContent = selected?.cue || ''; $('audio-cue').textContent = selected?.audio?.summary || '';
  $('scene-length').textContent = `约 ${selected?.duration || 0} 秒`; $('cue-select').value = scene ? String(state.index) : '-1';
  document.querySelectorAll('.scene-item').forEach(el => { el.style.opacity = state.index === Number(el.dataset.sceneIndex) ? '1' : '.55'; });
  requestAnimationFrame(render);
}
requestAnimationFrame(render);
