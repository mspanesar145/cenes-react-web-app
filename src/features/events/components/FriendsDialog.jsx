import React, { useEffect, useState } from 'react';
import { Search, Users, UserRoundPlus, X, Check } from 'lucide-react';
import { people, setPeople } from '../../../utils/shared';
import Avatar from '../../../components/common/Avatar';
import { useAppState } from '../../../app/AppContext';
import { api } from '../../../services/api';

function remember(list) {
  const map = new Map(people.map(p => [p.id, p]));
  for (const p of list) {
    if (!p.userId) continue;
    const name = p.displayName || 'Member';
    map.set(p.userId, { ...map.get(p.userId), id: p.userId, name, initials: name.split(/\s+/).map(n => n[0]).slice(0, 2).join(''), photo: p.profileImageUrl || map.get(p.userId)?.photo });
  }
  setPeople([...map.values()]);
  return list.filter(p => p.userId).map(p => map.get(p.userId));
}
export default function FriendsDialog({manage=false,embedded=false,onClose}) {
 const {friendModal,profile,draft,form,setForm,setFriendModal,events}=useAppState();
 const open=manage||friendModal, close=()=>manage?onClose():setFriendModal(false);
 const [tab,setTab]=useState('All'),[query,setQuery]=useState(''),[rows,setRows]=useState([]),[error,setError]=useState(''),[busy,setBusy]=useState(true),[revision,refresh]=useState(0);
 useEffect(()=>{if(!open)return;let live=true;setBusy(true);setError('');setRows([]);Promise.all([api.friends(),api.suggested(),manage?api.hidden():Promise.resolve([])]).then(lists=>{if(!live)return;const map=new Map();lists.forEach((list,i)=>remember(list).forEach(p=>{if(!map.has(p.id))map.set(p.id,{...p,kind:['Friends','Suggested','Hidden'][i]})}));setRows([...map.values()]);}).catch(e=>{if(live)setError(e.message)}).finally(()=>{if(live)setBusy(false)});return()=>{live=false}},[open,revision,manage]);
 if(!open)return null;
 const selected=form.members.filter(id=>id!==profile.userId);
 const toggle=id=>setForm(f=>({...f,members:f.members.includes(id)?f.members.filter(x=>x!==id):[...f.members,id]}));
 const action=async(p,link=false)=>{if(busy)return;if(!confirm(link?'Create a private reconnection link for this person?':p.kind==='Friends'?'Move this friend to Suggested?':'Hide this person permanently from suggestions?'))return;setBusy(true);try{if(link){const r=await api.connectionLink(p.id);window.prompt('Share this link only with '+p.name,location.origin+'/?connection='+encodeURIComponent(r.token));}else{await (p.kind==='Friends'?api.removeFriend(p.id):api.hideFriend(p.id));refresh(v=>v+1);}}catch(e){setError(e.message)}finally{setBusy(false)}};
 const visible=rows.filter(p=>p.id!==profile.userId&&(tab==='All'?p.kind!=='Hidden':p.kind===tab)&&p.name.toLowerCase().includes(query.toLowerCase()));
 return <div className={embedded?"friends-embedded":"modal-shade"} onClick={embedded?undefined:close}><section className="card cenes-modal invite-dialog" role={embedded?undefined:"dialog"} aria-modal={embedded?undefined:true} aria-label="Friends" onClick={e=>e.stopPropagation()}><header className="invite-header"><div className="invite-emblem"><Users/></div><h2>{manage?'Your connections':'Invite friends'}</h2><p>{manage?"Manage friends and suggested connections.":"Choose people to invite to your event."}</p>{!embedded&&<button className="invite-close" onClick={close} aria-label="Close"><X/></button>}</header><div className="invite-body"><div className="invite-tabs">{['All','Friends','Suggested',...(manage?['Hidden']:[])].map(t=><button key={t} className={tab===t?'active':''} onClick={()=>setTab(t)}>{t}</button>)}</div><div className="invite-input"><Search/><input placeholder="Search your connections" value={query} onChange={e=>setQuery(e.target.value)}/></div>{error&&<p role="alert">{error}</p>}<div className="invite-results">{busy?<p>Loading…</p>:visible.length?visible.map(p=><div className={"invite-person "+(!manage&&selected.includes(p.id)?"selected":"")} key={p.id}><Avatar id={p.id} size={40}/><span><strong>{p.name}</strong><small>{p.kind}</small></span>{manage?<>{p.kind!=='Hidden'&&<button disabled={busy} className="friend-action" title={p.kind==='Friends'?'Move to suggested':'Hide connection'} aria-label={'Remove '+p.name} onClick={()=>action(p)}><X size={18}/></button>}<button className="friend-action" disabled={busy} onClick={()=>action(p,true)}>Reconnect</button></>:<button disabled={!!draft&&!events.find(e=>e.id===draft)?.membersLoaded} aria-pressed={selected.includes(p.id)} onClick={()=>toggle(p.id)}>{selected.includes(p.id)?<Check/>:'Select'}</button>}</div>):!error&&!query.trim()&&(tab==='All'||tab==='Friends')&&!rows.some(p=>p.id!==profile.userId&&p.kind==='Friends')?<div className="invite-empty"><UserRoundPlus size={36} aria-hidden="true"/><strong>Bring your friends to Cenes!</strong><p>Share an event invitation link with your friends. Once they join your event and connect with you, they’ll appear in your Friends list.</p><small>Open an event you host and select Share Link to invite friends.</small></div>:<p>No connections found.</p>}</div></div>{!embedded&&<footer className="invite-footer">{!manage&&<span>{selected.length} selected</span>}<button className="primary" onClick={close}>Done</button></footer>}</section></div>;
}
