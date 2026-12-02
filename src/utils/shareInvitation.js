export function isMobileBrowser(nav) {
  return nav.userAgentData?.mobile === true || /Android|iPhone|iPad|iPod|Mobile/i.test(nav.userAgent || '') || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
}
export async function copyLink(url) {
  try {
    if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(url); return; }
  } catch { /* older browsers may support the legacy copy command */ }
  const field = document.createElement('textarea');
  field.value=url; field.readOnly=true;
  field.style.cssText='position:fixed;left:0;top:0;opacity:0;pointer-events:none';
  const previous=document.activeElement;
  document.body.appendChild(field);
  try {
    field.focus(); field.select(); field.setSelectionRange(0,url.length);
    if (!document.execCommand('copy')) throw new Error('Clipboard unavailable');
  } finally { field.remove(); previous?.focus?.(); }
}
