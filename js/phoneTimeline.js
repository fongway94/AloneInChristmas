// 根据演出时间计算手机显示；暂停、重播及双视窗共享相同结果。
export function notificationClock(baseClock, notifications, time) {
  const received = notifications.filter(item => time >= item.at);
  return received.at(-1)?.receivedAt || baseClock;
}

// 通知与聊天消息按共享时间轴推近；草稿则从输入开始一直放大到删除完成。
export function phoneFocusIntervals(scene) {
  if (!scene) return [];
  const events = scene.type === 'phone' ? (scene.notifications || []).map(item => item.at)
    : scene.type === 'chat' ? (scene.messages || []).map(item => item.at)
      : scene.type === 'social' ? (scene.posts || []).map(item => item.at)
        : scene.type === 'call' ? [scene.phoneShowAt ?? 1] : [];
  const focusDuration = scene.type === 'chat' ? 2.4 : 1.35;
  const intervals = events.map(start => ({ start, end: start + focusDuration }));
  if (scene.type === 'draft') {
    const deletionEnd = 8 + Array.from(scene.draft || '').length / 8 + .4;
    intervals.push({ start: 2, end: Math.min(scene.duration ?? deletionEnd, deletionEnd) });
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
  const typed = Math.min(length, Math.max(0, Math.floor((time - 2) * 4)));
  const deleted = Math.max(0, Math.floor((time - 8) * 8));
  return Math.max(0, typed - deleted);
}

// 将帖子间的平滑上滑位置映射为帖子高度的倍数。
export function socialPosition(posts, time) {
  return posts.slice(1).reduce((position, post) => {
    const t = Math.max(0, Math.min(1, (time - post.at) / 1.1));
    return position + t * t * (3 - 2 * t);
  }, 0);
}
