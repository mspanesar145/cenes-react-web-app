import React,{useState,useEffect} from 'react';
import {CalendarDays,Maximize2} from 'lucide-react';
export default function AdaptiveEventImage({src,onOrientation,placeholder='Cenes event'}) {
 const [ratio,setRatio]=useState(null),[failed,setFailed]=useState(false),[open,setOpen]=useState(false);
 useEffect(()=>{if(!open)return;const close=e=>{if(e.key==='Escape')setOpen(false)};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close)},[open]);
 const loaded=e=>{const r=e.currentTarget.naturalWidth/e.currentTarget.naturalHeight;if(!Number.isFinite(r)||r<=0)return;setRatio(r);onOrientation?.(r<.85?'portrait':r>1.15?'landscape':'square')};
 if(!src||failed)return <div className="placeholder-cover default-event-cover"><img src="/default-invitation.jpg" alt={placeholder}/></div>;
 return <><button type="button" className="adaptive-image" aria-label="View full event image" onClick={()=>setOpen(true)} style={{aspectRatio:ratio?Math.max(.55,Math.min(2.5,ratio)):1.6}}><img src={src} alt="Event cover" onLoad={loaded} onError={()=>{setFailed(true);onOrientation?.('landscape')}} style={{objectFit:ratio&&ratio>=.55&&ratio<=2.5?'cover':'contain'}}/><span className="image-expand"><Maximize2 size={18}/></span></button>{open&&<div className="image-lightbox" role="dialog" aria-modal="true" aria-label="Full event image" onClick={()=>setOpen(false)}><button autoFocus type="button" aria-label="Close image" onClick={()=>setOpen(false)}>×</button><img src={src} alt="Full event cover" onClick={e=>e.stopPropagation()}/></div>}</>;
}
