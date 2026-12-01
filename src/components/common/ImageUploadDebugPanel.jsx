import React, {useState,useSyncExternalStore} from 'react';
import {imageDebugEnabled,imageDebugSnapshot,subscribeImageDebug,clearImageDebug} from '../../utils/imageUploadDebugger';
export default function ImageUploadDebugPanel(){
 const logs=useSyncExternalStore(subscribeImageDebug,imageDebugSnapshot);
 const [open,setOpen]=useState(true),[copied,setCopied]=useState('');
 if(!imageDebugEnabled)return null;
 const content=logs.join('\n');
 return <aside className="image-debug" aria-label="Image upload diagnostics"><button onClick={()=>setOpen(!open)} aria-expanded={open}>Image diagnostics ({logs.length}) {open?'−':'+'}</button>{open&&<><textarea readOnly aria-label="Diagnostic logs" value={content} placeholder="Select an image to begin."/><div><button onClick={async()=>{try{await navigator.clipboard.writeText(content);setCopied('Copied');}catch{setCopied('Select and copy the text above manually.');}}}>Copy logs</button><button onClick={()=>{clearImageDebug();setCopied('');}}>Clear</button><small role="status">{copied}</small></div></>}</aside>;
}
