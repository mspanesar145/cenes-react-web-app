export const imageDebugEnabled = new URLSearchParams(location.search).get('debugImages') === 'true';
let entries = [];
const listeners = new Set();
export const imageDebugSnapshot = () => entries;
export function subscribeImageDebug(fn) { listeners.add(fn); return () => listeners.delete(fn); }
export function clearImageDebug() { entries = []; listeners.forEach(fn => fn()); }
export function imageDebug(stage, details = '') {
  if (!imageDebugEnabled) return;
  entries = [...entries.slice(-199), `${new Date().toISOString()} ${stage}${details ? ' | '+details : ''}`];
  listeners.forEach(fn => fn());
}
export const fileInfo = file => `type=${file.type || 'unknown'}, bytes=${file.size}`;
export const errorInfo = err => `name=${err?.name || 'Error'}, status=${Number(err?.status) || 'unknown'}`;
