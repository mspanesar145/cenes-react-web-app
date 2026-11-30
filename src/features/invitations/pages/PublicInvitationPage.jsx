import React,{useEffect,useState} from 'react';
import {api} from '../../../services/api';
import {base} from '../../../services/httpClient';
import LoginPage from '../../auth/pages/LoginPage';
import {useAppState} from '../../../app/AppContext';
export default function PublicInvitationPage({token}) {
 const {profile,restoring,restoreError}=useAppState();
 const [data,setData]=useState(null),[error,setError]=useState(''),[auth,setAuth]=useState(false),[busy,setBusy]=useState(false);
 useEffect(()=>{let live=true;api.publicInvitation(token).then(d=>{if(live)setData(d)}).catch(()=>{if(live)setError('This invitation is unavailable or expired.');});return()=>{live=false}},[token]);
 const ready=profile?.profileCompleted && !restoring && !restoreError;
 const accept=async()=>{if(!ready){setAuth(true);return;}setBusy(true);setError('');try{const r=await api.acceptInvitation(token);location.replace('/?event='+encodeURIComponent(r.eventId));}catch(e){setError(e.message||'Unable to join event');}finally{setBusy(false);}};
 const date=v=>{try{return new Intl.DateTimeFormat(undefined,{dateStyle:'full',timeStyle:'short',timeZone:data.timezone}).format(new Date(v));}catch{return new Date(v).toLocaleString();}};
 return <main style={{maxWidth:560,margin:'32px auto',padding:16}}><div className="card" style={{padding:24}}><h1 style={{color:'#8950cb'}}>cenes.</h1><p>You're invited!</p>{data?<>{data.hasImage&&<img referrerPolicy="no-referrer" src={base+'/api/v1/invitations/'+encodeURIComponent(token)+'/image'} alt="Event cover" style={{width:'100%',borderRadius:16,maxHeight:260,objectFit:'cover'}}/>}<h2>{data.title}</h2><p>{date(data.startTime)} – {date(data.endTime)}</p><p>{data.location}</p><p style={{whiteSpace:'pre-wrap'}}>{data.description}</p><button className="primary wide" disabled={busy||restoring} onClick={accept}>{busy?'Joining…':ready?'Accept & join event':'Sign in to accept invitation'}</button><p><a href="/">Not attending / close invitation</a></p></>:!error?<p>Loading invitation…</p>:null}{error&&<p role="alert">{error}</p>}</div>{auth&&!ready&&!restoring&&<LoginPage/>}{auth&&ready&&<p>Signed in. Select Accept & join event to confirm.</p>}</main>;
}
