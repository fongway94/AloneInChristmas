// 根据演出时间计算手机显示；暂停、重播及双视窗共享相同结果。
export function notificationClock(baseClock, notifications, time) {
  const received = notifications.filter(item => time >= item.at);
  return received.at(-1)?.receivedAt || baseClock;
}

// 通知与聊天消息按共享时间轴推近；草稿先停顿三秒，再同步开始放大与输入。
const draftStart = 3;
const draftDeleteAt = 9;

export function draftTiming(scene) {
  const length = Array.from(scene?.draft || '').length;
  const end = draftDeleteAt + length / 8 + .4;
  return { start: draftStart, deleteAt: draftDeleteAt, end: Math.min(scene?.duration ?? end, end) };
}

export function phoneFocusIntervals(scene) {
  if (!scene) return [];
  const events = scene.type === 'phone' ? (scene.notifications || []).map(item => item.at)
    : scene.type === 'chat' ? (scene.messages || []).map(item => item.at)
      : scene.type === 'social' ? (scene.posts || []).map(item => item.at)
        : scene.type === 'call' ? [scene.phoneShowAt ?? 1] : [];
  const focusDuration = scene.type === 'chat' ? 2.4 : scene.type === 'phone' ? 2 : 1.35;
  if (scene.type === 'phone' || scene.type === 'chat') {
    if (!events.length) return [];
    return [{ start: events[0], end: events.at(-1) + focusDuration }];
  }
  const intervals = events.map(start => ({ start, end: start + focusDuration }));
  if (scene.type === 'draft') {
    const { start, end } = draftTiming(scene);
    intervals.push({ start, end });
  }
  return intervals;
}

export function phoneFocusActive(intervals, time) {
  return intervals.some(({ start, end }) => time >= start && time < end);
}

// Keep the animated draft and its typing ticks synchronized to the shared scene clock.
export function draftTextLength(scene, time) {
  if (scene?.type !== 'draft') return 0;
  const length = Array.from(scene.draft || '').length;
  const { start, deleteAt } = draftTiming(scene);
  const typed = Math.min(length, Math.max(0, Math.floor((time - start) * 4)));
  const deleted = Math.max(0, Math.floor((time - deleteAt) * 8));
  return Math.max(0, typed - deleted);
}

// 将帖子间的平滑上滑位置映射为帖子高度的倍数。
export function socialPosition(posts, time) {
  return posts.slice(1).reduce((position, post) => {
    const t = Math.max(0, Math.min(1, (time - post.at) / 1.1));
    return position + t * t * (3 - 2 * t);
  }, 0);
}
