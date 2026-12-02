import React, {useEffect, useRef, useState} from 'react';
import {Share2} from 'lucide-react';
import {api} from '../../../services/api';
import {isMobileBrowser, copyLink} from '../../../utils/shareInvitation';

export default function ShareInvitationButton({event}) {
  const [busy,setBusy] = useState(false);
  const [toast,setToast] = useState('');
  const [fallback,setFallback] = useState(null);
  const lock = useRef(false);
  const timer = useRef(null);
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  const announce = message => {
    clearTimeout(timer.current); setToast(message);
    timer.current = setTimeout(()=>setToast(''),3500);
  };
  const copy = async url => {
    try { await copyLink(url); setFallback(null); announce('Invitation link copied!'); }
    catch { setFallback({url,share:false}); }
  };
  const nativeShare = async url => {
    try { await navigator.share({title:event.title,url}); setFallback(null); }
    catch (error) {
      if (error.name === 'AbortError') { setFallback(null); return; }
      // A slow API response can consume transient user activation.
      if (error.name === 'NotAllowedError') setFallback({url,share:true});
      else await copy(url);
    }
  };
  const handle = async () => {
    if (lock.current) return;
    lock.current=true; setBusy(true); setFallback(null);
    const mobile = isMobileBrowser(navigator) && typeof navigator.share === 'function';
    let url;
    try {
      const pending = api.createInvitation(event.id).then(({token})=>{
        if (!token) throw new Error('Missing invitation token');
        return `${location.origin}/?invite=${encodeURIComponent(token)}`;
      });
      // Safari requires clipboard access to start during the click itself.
      // Supply the eventual URL as a promised ClipboardItem when supported.
      if (!mobile && navigator.clipboard?.write && typeof ClipboardItem !== 'undefined') {
        try {
          await navigator.clipboard.write([new ClipboardItem({'text/plain':pending.then(value=>new Blob([value],{type:'text/plain'}))})]);
          announce('Invitation link copied!'); return;
        } catch { /* use the normal clipboard fallback below */ }
      }
      url = await pending;
      if (mobile) await nativeShare(url); else await copy(url);
    } catch { announce('Unable to create invitation link. Please try again.'); }
    finally { lock.current=false; setBusy(false); }
  };
  return <>
    <button className="ghost wide" disabled={busy} onClick={handle}><Share2 size={16}/>{busy?'Preparing link…':'Share Link'}</button>
    {toast && <div className="invitation-share-toast" role="status">{toast}</div>}
    {fallback && <div className="invitation-share-fallback">
      <p>{fallback.share?'Your invitation is ready. Tap Share now to open your apps.':'Copy the invitation link below.'}</p>
      <input aria-label="Invitation link" readOnly value={fallback.url} onFocus={e=>e.target.select()}/>
      {fallback.share && <button className="primary wide" onClick={()=>nativeShare(fallback.url)}>Share now</button>}
      <button className="ghost wide" onClick={()=>copy(fallback.url)}>Copy link</button>
      <button className="linkbtn" onClick={()=>setFallback(null)}>Close</button>
    </div>}
  </>;
}
