// 根据演出时间计算手机显示；暂停、重播及双视窗共享相同结果。
export function notificationClock(baseClock, notifications, time) {
  const received = notifications.filter(item => time >= item.at);
  return received.at(-1)?.receivedAt || baseClock;
}

// 手机收到内容时做短暂、轻柔的推近；保留大字阅读栏，避免把全部可读性押在手机字上。
export function phoneFocusIntervals(scene) {
  if (!scene) return [];
  const events = scene.type === 'phone' ? (scene.notifications || []).map(item => item.at)
    : scene.type === 'chat' ? (scene.messages || []).map(item => item.at)
      : scene.type === 'social' ? (scene.posts || []).map(item => item.at)
        : scene.type === 'call' ? [scene.phoneShowAt ?? 1] : [];
  const intervals = events.map(start => ({ start, end: start + 1.35 }));
  if (scene.type === 'draft') {
    const typingEnd = Math.min(7.6, 2 + Array.from(scene.draft || '').length / 4 + .55);
    intervals.push({ start: 2, end: typingEnd }, { start: 8, end: 9.35 });
  }
  return intervals;
}

export function phoneFocusActive(intervals, time) {
  return intervals.some(({ start, end }) => time >= start && time < end);
}

// 将帖子间的平滑上滑位置映射为帖子高度的倍数。
export function socialPosition(posts, time) {
  return posts.slice(1).reduce((position, post) => {
    const t = Math.max(0, Math.min(1, (time - post.at) / 1.1));
    return position + t * t * (3 - 2 * t);
  }, 0);
}
