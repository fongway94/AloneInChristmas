import { SceneManager, scenes, elapsed, sceneAudioLevels } from './sceneManager.js?v=act6-crowd-motion2';
import { createAudioManager } from './createAudioManager.js?v=prelude-phone-smooth1';
import { createAtmosphere } from './atmosphere.js';
import { notificationClock, socialPosition, phoneFocusIntervals, phoneFocusActive, draftTextLength } from './phoneTimeline.js?v=prelude-phone-smooth1';
import { playTypingClick } from './typingSound.js?v=audio-reliability1';
import { xmasSynth } from './xmasSynth.js?v=audio4';
const manager = new SceneManager();
const preview = new URLSearchParams(location.search).has('preview');
const audio = createAudioManager(preview);
// 收集場景音源與圖片，提前預載以降低切換時的等待
function sceneAudioSources(scene) {
  if (!scene?.audio) return [];
  const cfg = scene.audio;
  return [
    ...(cfg.music ? [cfg.music.src] : []),
    ...(cfg.ambience || []).map(item => item.src),
    ...(cfg.effects || []).filter(item => !item.preservePitch).map(item => item.src)
  ].filter(Boolean);
}
function fitFinalCaption(caption) {
  if (!caption) return;
  const stage = document.getElementById('stage');
  if (!stage?.clientHeight || !caption.clientHeight) return;
  const step = .2;
  let size = 12.5;
  caption.style.setProperty('font-size', `${size}cqh`, 'important');
  while (size > 8.2 && caption.scrollHeight > caption.clientHeight + 1) {
    size = Math.max(8.2, Math.round((size - step) * 10) / 10);
    caption.style.setProperty('font-size', `${size}cqh`, 'important');
  }
}
function sceneImageSources(scene) {
  if (!scene) return [];
  return [scene.background, scene.overlayBackground, ...(scene.posts || []).map(post => post.photo)].filter(Boolean);
}
// 短音效及人声体积小，可全部提前解码；长音乐/环境音只预载前两幕，其余在空闲时分批预载，避免一次解码太多占用手机内存
if (!preview) {
  const shortSources = scenes.flatMap(scene => scene.audio?.effects || []).filter(track => !track.preservePitch).map(track => track.src).filter(Boolean);
  if (audio.preload) audio.preload(shortSources);
  else for (const src of new Set(shortSources)) fetch(src, { cache: 'force-cache' }).then(r => r.arrayBuffer()).catch(() => {});
  const longSources = [...new Set(scenes.slice(0, 2).flatMap(sceneAudioSources))];
  if (audio.preload) audio.preload(longSources);
  else for (const src of longSources) fetch(src, { cache: 'force-cache' }).then(r => r.arrayBuffer()).catch(() => {});
  const restLong = [...new Set(scenes.slice(2).flatMap(sceneAudioSources))].filter(src => !longSources.includes(src));
  const warmRest = () => { if (audio.preload) audio.preload(restLong); else for (const src of restLong) fetch(src, { cache: 'force-cache' }).then(r => r.arrayBuffer()).catch(() => {}); };
  if ('requestIdleCallback' in window) requestIdleCallback(warmRest, { timeout: 8000 });
  else setTimeout(warmRest, 3000);
}
// 預載下一場景的音樂與圖片：操作員推進前先解碼好，切換時即時播放
function preloadNextScene(index) {
  const next = scenes[index + 1];
  if (!next) return;
  if (audio.preloadScene) audio.preloadScene(next);
  else if (audio.preload) audio.preload(sceneAudioSources(next));
  for (const src of sceneImageSources(next)) {
    const image = new Image(); image.src = src;
    if (image.decode) image.decode().catch(() => {});
  }
}
// 把舞台音频状态回传操作台；预览窗口不广播，避免误报。
let soundChannel = null, lastSoundReport = 0;
if (!preview) try { soundChannel = new BroadcastChannel('alone-in-christmas-audio-status'); } catch (_) {}
// 提前载入图片，降低现场切换时等待解码的机率。前两幕立即载入，其余在空闲时分批载入，避免一次下载 77MB 塞爆网络、反而拖慢音乐下载
const earlyImages = [...new Set(scenes.slice(0, 2).flatMap(sceneImageSources))];
for (const src of earlyImages) { const image = new Image(); image.src = src; if (image.decode) image.decode().catch(() => {}); }
const restImages = [...new Set(scenes.slice(2).flatMap(sceneImageSources))].filter(src => !earlyImages.includes(src));
const warmImages = () => { for (const src of restImages) { const image = new Image(); image.src = src; if (image.decode) image.decode().catch(() => {}); } };
if ('requestIdleCallback' in window) requestIdleCallback(warmImages, { timeout: 8000 });
else setTimeout(warmImages, 3000);
const root = document.querySelector('#stage');
let currentIndex = null, currentRun = null, view = null, state;

let lastDraftLen = 0;
// 所有图标均为本地线条图形，界面是演出模拟，不连接任何社交平台。
const socialIcons = {
  heart: '<path d="M20.8 4.8a5.4 5.4 0 0 0-7.6 0L12 6l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 21l8.8-8.6a5.4 5.4 0 0 0 0-7.6Z"/>',
  message: '<path d="M21 11.5c0 4.7-4 8.5-9 8.5-1 0-2-.2-2.9-.5L5 21l.5-3.5A8.1 8.1 0 0 1 3 11.5C3 6.8 7 3 12 3s9 3.8 9 8.5Z"/><path d="m8 13 3.2-3.2 2.1 2 2.7-2.1"/>',
  comment: '<path d="M21 11.5c0 4.7-4 8.5-9 8.5-1.2 0-2.2-.2-3.2-.6L4.4 21l.7-4A8 8 0 0 1 3 11.5C3 6.8 7 3 12 3s9 3.8 9 8.5Z"/>',
  send: '<path d="m22 3-8.5 18-3-7-7-3L22 3Z"/><path d="m10.5 14 5-5"/>',
  bookmark: '<path d="M5 3h14v18l-7-4-7 4V3Z"/>',
  home: '<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3V10Z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
  add: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>',
  reels: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 5l3 5m3-5 3 5m-7 3 5 2.5-5 2.5v-5Z"/>',
  profile: '<circle cx="12" cy="8" r="3.5"/><path d="M5 21c.4-4.2 2.8-6.3 7-6.3s6.6 2.1 7 6.3"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>'
};
function socialIcon(name) {
  const span = document.createElement('span'); span.className = 'ig-icon'; span.setAttribute('aria-hidden', 'true');
  span.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${socialIcons[name]}</svg>`;
  return span;
}
function socialAvatar(photo, label) {
  const ring = document.createElement('span'); ring.className = 'ig-avatar';
  const image = document.createElement('img'); image.src = photo; image.alt = ''; ring.append(image);
  ring.setAttribute('aria-label', label); return ring;
}
function verticalCenterWithin(element, ancestor) {
  if (!element || !ancestor?.offsetHeight) return 50;
  const elementRect = element.getBoundingClientRect(), ancestorRect = ancestor.getBoundingClientRect();
  // Both rectangles include the phone's current scale, so the ratio stays in phone-local coordinates.
  const localRatio = (elementRect.top + elementRect.height / 2 - ancestorRect.top) / ancestorRect.height;
  return Math.max(0, Math.min(100, localRatio * 100));
}

function createCrowdWalkers() {
  const overlay = document.createElement('div');
  overlay.className = 'crowd-walkers';
  overlay.setAttribute('aria-hidden', 'true');
  const walkers = [
    { className: 'walker-left', direction: '', coat: '#8d4037', width: '6.1cqw', ground: '1%', duration: '19s', delay: '-10s', opacity: '.74' },
    { className: 'walker-mid', direction: 'reverse', coat: '#536d68', width: '5.2cqw', ground: '3%', duration: '22s', delay: '-16s', opacity: '.59' },
    { className: 'walker-right', direction: '', coat: '#b1814c', width: '7cqw', ground: '0%', duration: '17s', delay: '-5s', opacity: '.78' },
    { className: 'walker-far', direction: 'reverse', coat: '#695d75', width: '4.4cqw', ground: '7%', duration: '24s', delay: '-20s', opacity: '.48' },
    { className: 'walker-center', direction: '', coat: '#657d92', width: '5.6cqw', ground: '2%', duration: '21s', delay: '-13s', opacity: '.66' }
  ];
  for (const item of walkers) {
    const walker = document.createElement('div');
    walker.className = `crowd-walker ${item.className}${item.direction ? ` ${item.direction}` : ''}`;
    walker.style.setProperty('--walker-coat', item.coat);
    walker.style.setProperty('--walker-width', item.width);
    walker.style.setProperty('--walker-ground', item.ground);
    walker.style.setProperty('--walker-duration', item.duration);
    walker.style.setProperty('--walker-delay', item.delay);
    walker.style.setProperty('--walker-opacity', item.opacity);
    walker.innerHTML = '<svg viewBox="0 0 100 220" focusable="false"><g class="walker-body"><circle class="walker-head" cx="50" cy="27" r="13"/><path class="walker-coat" d="M39 44 Q50 39 61 44 L68 111 Q50 121 32 111 Z"/><path class="walker-arm arm-left" d="M38 52 Q27 72 34 99"/><path class="walker-arm arm-right" d="M62 52 Q74 71 67 99"/><path class="walker-leg leg-left" d="M42 112 L39 164 L31 211"/><path class="walker-leg leg-right" d="M58 112 L61 164 L70 211"/><path class="walker-scarf" d="M42 46 Q51 52 60 45 L57 58 Q49 61 43 55 Z"/></g></svg>';
    overlay.append(walker);
  }
  return overlay;
}

function build(scene) {
  const previous = root.querySelector('.scene-layer:not(.leaving)');
  if (previous) { previous.classList.add('leaving'); setTimeout(() => previous.remove(), 1500); }
  if (!scene) return null;
  const layer = document.createElement('div'); layer.className = `scene-layer scene-${scene.type}`;
  const environment = document.createElement('div'); environment.className = 'environment'; environment.style.backgroundImage = `url("${scene.background}")`;
  layer.append(environment);
  let lightReveal = null;
  if (scene.overlayBackground) { lightReveal = document.createElement('div'); lightReveal.className = 'light-reveal'; lightReveal.style.backgroundImage = `url("${scene.overlayBackground}")`; layer.append(lightReveal); }
  const warmGlow = document.createElement('div'); warmGlow.className = 'warm-glow'; warmGlow.style.opacity = String(scene.warmth || 0); layer.append(warmGlow);
  const haze = document.createElement('div'); haze.className = 'atmosphere'; layer.append(haze);
  const motionCanvas = document.createElement('canvas'); motionCanvas.className = 'motion-canvas'; motionCanvas.setAttribute('aria-hidden', 'true'); layer.append(motionCanvas);
  const motion = createAtmosphere(motionCanvas, scene.motion);
  if (scene.id === 'crowd-scene') layer.append(createCrowdWalkers());
  const phoneFocus = phoneFocusIntervals(scene);
  let phone = null; const cards = [];
  if (['phone', 'social', 'draft', 'chat', 'call'].includes(scene.type)) {
    phone = document.createElement('div'); phone.className = `phone phone-${scene.type}`;
    phone.innerHTML = `<div class="phone-edge"><div class="screen"><div class="wallpaper"></div><div class="status"><span></span><span class="status-icons"><span>◢</span><span>◕</span><span class="battery"></span></span></div><div class="island"></div><div class="lock"><div class="lock-icon">⌁</div><div class="date"></div><div class="clock"></div></div><div class="notifications"></div><div class="phone-bottom"><span class="bottom-button">◉</span><span class="bottom-button camera">◉</span></div><div class="home-bar"></div></div></div>`;
    phone.querySelector('.status > span').textContent = scene.clock; phone.querySelector('.date').textContent = scene.date; phone.querySelector('.clock').textContent = scene.clock;
    if (scene.type === 'social') {
      const social = document.createElement('div'); social.className = 'social-post';
      const header = document.createElement('div'); header.className = 'social-header';
      const brand = document.createElement('span'); brand.className = 'ig-brand'; brand.textContent = 'Instagram';
      const headerActions = document.createElement('span'); headerActions.className = 'ig-header-actions';
      headerActions.append(socialIcon('heart'), socialIcon('message')); header.append(brand, socialIcon('chevron'), headerActions);
      const stories = document.createElement('div'); stories.className = 'ig-stories';
      scene.posts.forEach(item => {
        const story = document.createElement('div'); story.className = 'ig-story';
        const label = document.createElement('span'); label.className = 'ig-story-label'; label.textContent = item.author;
        story.append(socialAvatar(item.photo, item.author), label); stories.append(story);
      });
      const viewport = document.createElement('div'); viewport.className = 'social-viewport';
      const feed = document.createElement('div'); feed.className = 'social-feed';
      scene.posts.forEach(item => {
        const post = document.createElement('article'); post.className = 'social-card';
        const author = document.createElement('div'); author.className = 'social-author';
        const authorName = document.createElement('strong'); authorName.textContent = item.author;
        const more = document.createElement('span'); more.className = 'ig-more'; more.textContent = '···'; more.setAttribute('aria-hidden', 'true');
        author.append(socialAvatar(item.photo, item.author), authorName, more);
        const image = document.createElement('img'); image.className = 'ig-photo'; image.src = item.photo; image.alt = item.author + '的聚会照片';
        const actions = document.createElement('div'); actions.className = 'social-actions';
        actions.append(socialIcon('heart'), socialIcon('comment'), socialIcon('send'));
        const bookmark = socialIcon('bookmark'); bookmark.classList.add('ig-save'); actions.append(bookmark);
        const likes = document.createElement('div'); likes.className = 'ig-likes'; likes.textContent = item.likes || '其他人赞过';
        const caption = document.createElement('div'); caption.className = 'social-caption';
        const captionAuthor = document.createElement('strong'); captionAuthor.textContent = item.author;
        caption.append(captionAuthor, document.createTextNode('  ' + item.caption));
        const age = document.createElement('div'); age.className = 'ig-age'; age.textContent = item.age || '';
        post.append(author, image, actions, likes, caption, age); feed.append(post);
      });
      viewport.append(feed);
      const nav = document.createElement('div'); nav.className = 'ig-nav'; nav.setAttribute('aria-hidden', 'true');
      ['home', 'search', 'add', 'reels', 'profile'].forEach(icon => nav.append(socialIcon(icon)));
      social.append(header, stories, viewport, nav); phone.querySelector('.screen').append(social);
    }
    if (scene.type === 'draft') {
      const draftView = document.createElement('div'); draftView.className = 'draft-view';
      draftView.innerHTML = '<div class="phone-view-header">‹　朋友</div><div class="draft-date">今天</div><div class="draft-input"><span class="draft-text"></span><span class="draft-cursor"></span></div>';
      phone.querySelector('.screen').append(draftView);
    }
    if (scene.type === 'chat') {
      const chatView = document.createElement('div'); chatView.className = 'chat-view';
      const header = document.createElement('div'); header.className = 'phone-view-header'; header.textContent = `‹　${scene.chatTitle}`;
      const app = document.createElement('small'); app.className = 'chat-app'; app.textContent = 'WhatsApp'; header.append(app); chatView.append(header);
      const feed = document.createElement('div'); feed.className = 'chat-feed';
      scene.messages.forEach(item => {
        const bubble = document.createElement('div'); bubble.className = 'chat-bubble';
        const sender = document.createElement('strong'); sender.textContent = item.sender;
        const text = document.createElement('span');
        // 以本地图示呈现指定表情，避免演出电脑缺少彩色表情字型时显示方框。
        if (item.message.includes('🎄❤️')) {
          const [before, after] = item.message.split('🎄❤️'); text.append(document.createTextNode(before));
          [['assets/icons/tree.svg', '圣诞树'], ['assets/icons/heart.svg', '爱心']].forEach(([src, alt]) => { const icon = document.createElement('img'); icon.className = 'emoji-icon'; icon.src = src; icon.alt = alt; text.append(icon); });
          text.append(document.createTextNode(after || ''));
        } else text.textContent = item.message;
        bubble.append(sender, text); feed.append(bubble);
      });
      chatView.append(feed); const input = document.createElement('div'); input.className = 'chat-input'; input.textContent = '讯息'; chatView.append(input);
      phone.querySelector('.screen').append(chatView);
    }
    if (scene.type === 'call') {
      const call = document.createElement('div'); call.className = 'call-view';
      const label = document.createElement('div'); label.className = 'call-status'; label.textContent = '来电';
      const caller = document.createElement('div'); caller.className = 'call-name'; caller.textContent = scene.caller;
      const hint = document.createElement('div'); hint.className = 'call-hint'; hint.textContent = '电话响起';
      const accept = document.createElement('div'); accept.className = 'call-accept'; accept.textContent = '☎';
      call.append(label, caller, hint, accept); phone.querySelector('.screen').append(call);
    }
    (scene.notifications || []).forEach(item => {
      const card = document.createElement('div'); card.className = 'notification';
      const head = document.createElement('div'); head.className = 'notification-head';
      const icon = document.createElement('span'); icon.className = `app-icon ${item.color || 'sage'}`; icon.textContent = item.icon || '信';
      const sender = document.createElement('strong'); sender.textContent = item.sender;
      const now = document.createElement('span'); now.className = 'notification-time'; now.textContent = item.receivedAt || '现在';
      const message = document.createElement('div'); message.className = 'message'; message.textContent = item.message;
      head.append(icon, sender, now); card.append(head, message); phone.querySelector('.notifications').append(card); cards.push(card);
    });
    layer.append(phone);
  }
  let readable = null;
  if (scene.type === 'phone' && scene.id !== 'alarm-work') {
    readable = document.createElement('div'); readable.className = 'stage-readable'; readable.setAttribute('aria-hidden', 'true');
    const sender = document.createElement('div'); sender.className = 'stage-readable-sender';
    const message = document.createElement('div'); message.className = 'stage-readable-message';
    readable.append(sender, message); layer.append(readable);
  }
  let caption = null;
  if (scene.caption) { caption = document.createElement('div'); caption.className = 'scene-caption'; caption.classList.toggle('short', Array.from(scene.caption).length <= 12); caption.classList.toggle('final-caption', scene.id === 'ending'); caption.textContent = scene.captionPages?.[0]?.text || scene.caption; layer.append(caption); }
  let dialogue = null;
  if (scene.dialogues?.length) {
    const hasSpokenLines = scene.dialogues.some(item => !/^[（(]/.test(item.text.trim()));
    if (hasSpokenLines && ['bench-meeting', 'prayer', 'testimony-talk'].includes(scene.id)) {
      dialogue = document.createElement('div'); dialogue.className = 'scene-dialogue'; dialogue.setAttribute('aria-live', 'polite');
      const speaker = document.createElement('div'); speaker.className = 'd-speaker';
      const text = document.createElement('div'); text.className = 'd-text';
      dialogue.append(speaker, text); layer.append(dialogue);
    }
  }
  const fade = document.createElement('div'); fade.className = 'blackout'; layer.append(fade);

  root.append(layer);
  if (scene.id === 'ending') fitFinalCaption(caption);
  return { layer, phone, cards, caption, dialogue, dialogueIndex: -1, readable, motion, lightReveal, phoneFocus, motionFrame: null, captionPageIndex: scene.captionPages?.length ? 0 : null };
}
manager.subscribe(value => {
  state = value;
  if (currentIndex !== value.index || currentRun !== value.runId) {
    currentIndex = value.index; currentRun = value.runId;
    const scene = scenes[currentIndex];
    view = build(scene); audio.load(scene); preloadNextScene(currentIndex); xmasSynth.stop();
    if (scene?.synthTune && value.playing && !value.black && !value.muted && value.audioOutput !== 'operator') {
      xmasSynth.play(scene.synthTune, 0.12 * (value.volume ?? 1) * sceneAudioLevels(value, scene).music);
    }
  }
  if (!value.playing || value.muted || value.audioOutput === 'operator') { audio.update(0, false, true); xmasSynth.setVolume(0); }
  else if (scenes[value.index]?.synthTune) xmasSynth.setVolume(0.12 * (value.volume ?? 1) * sceneAudioLevels(value, scenes[value.index]).music);
});
function frame() {
  const scene = scenes[state.index];
  if (scene && view) {
    const rawTime = elapsed(state), time = Math.min(rawTime, scene.duration), { layer, phone, cards, caption, readable, motion } = view;
    const fullyFaded = scene.fadeAt != null && time >= scene.fadeAt + scene.fadeDuration;
    // 背景持续微动直到操作员推进；暂停时以同一个时间点冻结。
    const motionFrame = Math.floor(rawTime * 24);
    if (!state.black && !fullyFaded && view.motionFrame !== motionFrame) {
      motion.draw(rawTime); view.motionFrame = motionFrame;
    }
    if (!state.black && !fullyFaded) {
      const drift = (1 - Math.cos(rawTime * Math.PI / 48)) / 2;
      const embraceApproach = scene.motion.preset === 'embrace' ? .025 * (1 - Math.exp(-rawTime / 6)) : 0;
      layer.style.setProperty('--room-scale', String(1.025 + drift * .04 + embraceApproach));
    }
    layer.style.setProperty('--darkness', String(scene.dim || 0));
    layer.style.setProperty('--fade', scene.fadeAt == null ? '0' : String(Math.min(1, Math.max(0, (time - scene.fadeAt) / scene.fadeDuration))));
    const entrance = Math.min(1, time / scene.transitionIn);
    layer.style.setProperty('--entrance', String(entrance));
    if (view.lightReveal) { const reveal = Math.max(0, Math.min(1, (time - (scene.lightAt || 0)) / (scene.lightDuration || 5))); view.lightReveal.style.opacity = String(entrance * reveal); }
    layer.classList.toggle('paused', !state.playing || state.black || fullyFaded);
    if (caption) {
      const pages = scene.captionPages;
      const pageIndex = pages?.length ? pages.reduce((current, page, index) => time >= page.at ? index : current, -1) : -1;
      const captionShow = pages?.length ? pageIndex >= 0
        : time >= scene.captionAt && (!scene.captionDuration || time < scene.captionAt + scene.captionDuration);
      if (pages?.length && pageIndex >= 0 && view.captionPageIndex !== pageIndex) {
        caption.classList.remove('visible');
        caption.textContent = pages[pageIndex].text;
        fitFinalCaption(caption);
        void caption.offsetWidth;
        view.captionPageIndex = pageIndex;
      }
      caption.classList.toggle('visible', captionShow);
    }
    if (view.dialogue) {
      const dialogueItems = (scene.dialogues || []).slice().sort((a, b) =>
        (a.displayAt ?? a.at) - (b.displayAt ?? b.at));
      let index = -1;
      for (let i = 0; i < dialogueItems.length; i++) {
        if (time >= (dialogueItems[i].displayAt ?? dialogueItems[i].at)) index = i;
        else break;
      }
      const item = index >= 0 ? dialogueItems[index] : null;
      const start = item ? (item.displayAt ?? item.at) : 0;
      const nextStart = index >= 0 && index + 1 < dialogueItems.length
        ? (dialogueItems[index + 1].displayAt ?? dialogueItems[index + 1].at) : Infinity;
      const showDialogue = !!item && time < Math.min(nextStart, start + 8, scene.duration);
      if (index !== view.dialogueIndex) {
        view.dialogue.classList.remove('visible');
        view.dialogue.querySelector('.d-speaker').textContent = item?.speaker || '';
        view.dialogue.querySelector('.d-text').textContent = item?.text || '';
        void view.dialogue.offsetWidth;
        view.dialogueIndex = index;
      }
      view.dialogue.classList.toggle('visible', showDialogue);
    }

    if (phone) {
      const notes = scene.notifications || [];
      const count = notes.filter(n => time >= n.at).length;
      const clock = notificationClock(scene.clock, notes, time);
      phone.querySelector('.status > span').textContent = clock; phone.querySelector('.clock').textContent = clock;
      if (scene.type === 'social') phone.querySelector('.social-feed').style.transform = `translateY(${-100 * socialPosition(scene.posts, time)}%)`;
      const phoneVisible = time >= (scene.phoneShowAt ?? 1);
      phone.classList.toggle('phone-hidden', !phoneVisible);
      phone.classList.toggle('lit', phoneVisible);
      const messageItems = scene.type === 'phone' ? notes : scene.type === 'chat' ? scene.messages : [];
      let messageFocusIndex = -1;
      for (let i = 0; i < messageItems.length; i++) {
        if (time >= messageItems[i].at) messageFocusIndex = i;
        else break;
      }
      const focusActive = phoneVisible && phoneFocusActive(view.phoneFocus, time);
      const chooseFocusAnchor = focusActive && messageFocusIndex >= 0
        && (view.messageFocusIndex == null || view.messageFocusIndex < 0);
      if (chooseFocusAnchor) {
        // Keep the zoom centered on the stable message area instead of jumping to each new card.
        const target = scene.type === 'phone' ? phone.querySelector('.notifications')
          : scene.type === 'chat' ? phone.querySelector('.chat-feed') : null;
        if (target) phone.style.setProperty('--message-focus-y', `${verticalCenterWithin(target, phone)}%`);
        view.messageFocusIndex = messageFocusIndex;
      } else if (!focusActive) view.messageFocusIndex = -1;
      phone.classList.toggle('message-focus', focusActive);
      phone.classList.toggle('notification-focus', scene.type === 'phone' && focusActive);
      phone.classList.toggle('typing-focus', scene.type === 'draft' && focusActive);
      phone.classList.toggle('chat-focus', scene.type === 'chat' && focusActive);
      if (scene.type === 'social') phone.classList.toggle('show-social', phoneVisible && time >= (scene.posts[0]?.at ?? 1.8));
      phone.classList.toggle('show-interface', phoneVisible && time >= 1.4);
      // 場景結束時關閉手機屏幕與訊息卡片（社交、電話等類型）
      if ((scene.type === 'social' || scene.type === 'phone' || scene.type === 'chat') && time >= scene.duration) {
        phone.classList.add('phone-hidden');
        phone.classList.remove('lit'); phone.classList.remove('show-social'); phone.classList.remove('show-interface');
        cards.forEach(card => card.classList.remove('visible'));
      }
      if (scene.type === 'chat') phone.querySelectorAll('.chat-bubble').forEach((bubble, i) => bubble.classList.toggle('visible', time >= scene.messages[i].at));
      if (scene.type === 'draft') {
        const chars = Array.from(scene.draft), newLen = draftTextLength(scene, time);
        // Typing clicks share the selected output bus and effects slider with the other SFX.
        const typingVolume = state.muted || state.audioOutput !== 'stage' ? 0
          : (state.volume ?? 1) * (scene.audio.volume ?? 1) * sceneAudioLevels(state, scene).effects;
        if (newLen !== lastDraftLen) { playTypingClick(audio, typingVolume); lastDraftLen = newLen; }
        phone.querySelector('.draft-text').textContent = chars.slice(0, newLen).join('');
      }
      cards.forEach((card, i) => {
        const age = count - 1 - i; card.classList.toggle('visible', age >= 0 && age < 2);
        card.style.setProperty('--order', Math.max(0, age)); card.style.zIndex = String(i + 1);
      });
      if (readable) {
        let senderText = '', messageText = '', showReadable = false;
        if (scene.type === 'phone' && count) {
          const latest = notes[count - 1]; senderText = latest.sender; messageText = latest.message; showReadable = phoneVisible;
        }
        readable.classList.toggle('visible', showReadable);
        readable.querySelector('.stage-readable-sender').textContent = senderText;
        readable.querySelector('.stage-readable-message').textContent = messageText;
      }
      const lastAt = count ? notes[count - 1].at : -10;
      phone.classList.toggle('vibrate', state.playing && time < scene.duration && time - lastAt < .48);
    }
    // 音樂應持續播放，不應因畫面淡出（fullyFaded）或黑屏（black）而中斷；
    // 使用 rawTime（實際流逝時間）而非截斷於 scene.duration 的 time，避免音軌
    // 在場景結束後被反覆 seek 回舊位置而聽起來像停止。
    // 只有操作員暫停（playing=false）或靜音/輸出至操作台時才停止音軌。
    audio.update(rawTime, state.playing, state.muted || state.audioOutput === 'operator', state.volume ?? 1, sceneAudioLevels(state, scene));
  } else audio.update(0, state.playing, state.muted || state.audioOutput === 'operator');
  if (soundChannel && Date.now() - lastSoundReport > 1500) {
    soundChannel.postMessage({ status: audio.status?.() || '请点击舞台画面启用声音', at: Date.now() }); lastSoundReport = Date.now();
  }
  root.classList.toggle('manual-black', state.black);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// 移动浏览器通常要求 play() 直接发生在舞台页面的触摸手势内。
// 操作台预览始终静音；舞台画面不添加任何可见按钮或边框。
if (!preview) {
  let stageHadFocusOnPointerDown = false;
  root.addEventListener('pointerdown', () => {
    stageHadFocusOnPointerDown = document.activeElement === root;
    root.focus({ preventScroll: true });
  });
  window.addEventListener('pointerdown', () => {
    if (state.audioOutput === 'operator') return;
    // 在手勢中恢复同一个 AudioContext；即使还在开场黑屏也可以先解锁。
    audio.unlock?.();
    xmasSynth.init();
    const scene = scenes[state.index];
    if (!scene) return;
    const time = elapsed(state);
    // 音樂不應因畫面淡出或黑屏而中斷；只有暫停/靜音/輸出操作台才停止音軌。
    audio.update(time, state.playing, state.muted || state.audioOutput === 'operator', state.volume ?? 1,
      sceneAudioLevels(state, scene), true);
  });
  // Click/tap the stage to advance; standby/end states and any future interactive controls are ignored.
  root.addEventListener('click', event => {
    if (event.button !== 0 || event.target.closest('button,a,input,select,textarea,[data-no-advance]')) return;
    if (!stageHadFocusOnPointerDown) { stageHadFocusOnPointerDown = true; return; } // first click only gives a wireless remote focus
    stageHadFocusOnPointerDown = false;
    if (state.index < 0 || state.index >= scenes.length) return;
    manager.next();
  });
}
if (!preview) {
  document.addEventListener('keydown', event => {
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (key !== 'f' && /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
    if (['arrowleft', 'arrowright', 'f'].includes(key)) event.preventDefault();
    if (key === 'arrowright') manager.next();
    else if (key === 'arrowleft') manager.previous();
    else if (key === 'f') {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen().catch(() => {});
    }
  }, true);
}
const launchedForFullscreen = !preview && new URLSearchParams(location.search).get('fullscreen') === '1';
let fullscreenPrompt = null;
function showFullscreenPrompt() {
  if (!launchedForFullscreen || document.fullscreenElement || fullscreenPrompt) return;
  fullscreenPrompt = document.createElement('button');
  fullscreenPrompt.type = 'button'; fullscreenPrompt.className = 'fullscreen-prompt';
  fullscreenPrompt.textContent = '点击此处进入全屏投影 · 或按 F';
  fullscreenPrompt.addEventListener('click', () => {
    if (typeof document.documentElement.requestFullscreen !== 'function') return;
    document.documentElement.requestFullscreen().catch(() => {});
  });
  root.append(fullscreenPrompt);
}
if (launchedForFullscreen) {
  // Make the browser's user-gesture fallback visible immediately; auto-fullscreen
  // is only a best-effort attempt and is commonly blocked in newly opened windows.
  showFullscreenPrompt();
  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement) { fullscreenPrompt?.remove(); fullscreenPrompt = null; }
    else showFullscreenPrompt();
  });
  const tryAutoFullscreen = () => {
    if (typeof document.documentElement.requestFullscreen !== 'function') return;
    document.documentElement.requestFullscreen().catch(showFullscreenPrompt);
  };
  if (document.readyState === 'complete') tryAutoFullscreen();
  else window.addEventListener('load', tryAutoFullscreen, { once: true });
}
