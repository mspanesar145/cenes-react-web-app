export const today = new Date();
export const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
export const plus = n => {
  let d = new Date();
  d.setDate(d.getDate() + n);
  return iso(d);
};
export let people = [];
export const initialEvents = [];
export const stored = (key, initial) => {
  try {
    let v = localStorage.getItem(key);
    return v ? JSON.parse(v) : initial;
  } catch {
    return initial;
  }
};
export const name = id => people.find(p => p.id === id)?.name || 'Member';
export const fmtDate = s => new Date(s + 'T12:00:00').toLocaleDateString('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric'
});
export const fmtTime = s => new Date('2026-01-01T' + s + ':00').toLocaleTimeString('en-IN', {
  hour: 'numeric',
  minute: '2-digit'
});
export const repeatRules = {
  Never: null,
  Daily: 'FREQ=DAILY',
  Weekly: 'FREQ=WEEKLY',
  Monthly: 'FREQ=MONTHLY',
  Yearly: 'FREQ=YEARLY'
};
export const repeatLabel = rule => !rule ? 'Never' : Object.keys(repeatRules).find(k => repeatRules[k] === rule || 'RRULE:' + repeatRules[k] === rule) || rule;
export function setPeople(value) {
  people = value;
}
