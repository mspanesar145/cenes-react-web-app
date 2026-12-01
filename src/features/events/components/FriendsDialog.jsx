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
export default function FriendsDialog({manage=false,onClose}) {
 const {friendModal,profile,draft,form,setForm,setFriendModal}=useAppState();
 const open=manage||friendModal, close=()=>manage?onClose():setFriendModal(false);
 const [tab,setTab]=useState('All'),[query,setQuery]=useState(''),[rows,setRows]=useState([]),[error,setError]=useState(''),[busy,setBusy]=useState(false),[revision,refresh]=useState(0);
 useEffect(()=>{if(!open)return;let live=true;setBusy(true);setError('');setRows([]);Promise.all([api.friends(),api.suggested(),manage?api.hidden():Promise.resolve([])]).then(lists=>{if(!live)return;const map=new Map();lists.forEach((list,i)=>remember(list).forEach(p=>{if(!map.has(p.id))map.set(p.id,{...p,kind:['Friends','Suggested','Hidden'][i]})}));setRows([...map.values()]);}).catch(e=>{if(live)setError(e.message)}).finally(()=>{if(live)setBusy(false)});return()=>{live=false}},[open,revision,manage]);
 if(!open)return null;
 const selected=form.members.filter(id=>id!==profile.userId);
 const toggle=id=>setForm(f=>({...f,members:f.members.includes(id)?f.members.filter(x=>x!==id):[...f.members,id]}));
 const action=async(p,link=false)=>{if(busy)return;if(!confirm(link?'Create a private reconnection link for this person?':p.kind==='Friends'?'Move this friend to Suggested?':'Hide this person permanently from suggestions?'))return;setBusy(true);try{if(link){const r=await api.connectionLink(p.id);window.prompt('Share this link only with '+p.name,location.origin+'/?connection='+encodeURIComponent(r.token));}else{await (p.kind==='Friends'?api.removeFriend(p.id):api.hideFriend(p.id));refresh(v=>v+1);}}catch(e){setError(e.message)}finally{setBusy(false)}};
 const visible=rows.filter(p=>p.id!==profile.userId&&(tab==='All'?p.kind!=='Hidden':p.kind===tab)&&p.name.toLowerCase().includes(query.toLowerCase()));
 return <div className="modal-shade" onClick={close}><section className="card cenes-modal invite-dialog" role="dialog" aria-modal="true" aria-label="Friends" onClick={e=>e.stopPropagation()}><header className="invite-header"><h2>{manage?'Your connections':'Invite friends'}</h2><button className="invite-close" onClick={close} aria-label="Close"><X/></button></header><div className="invite-body"><div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{['All','Friends','Suggested',...(manage?['Hidden']:[])].map(t=><button key={t} className={tab===t?'primary':''} onClick={()=>setTab(t)}>{t}</button>)}</div><div className="invite-input"><Search/><input placeholder="Search your connections" value={query} onChange={e=>setQuery(e.target.value)}/></div>{error&&<p role="alert">{error}</p>}<div className="invite-results">{busy?<p>Loading…</p>:visible.length?visible.map(p=><div className="invite-person" key={p.id}><Avatar id={p.id} size={40}/><span><strong>{p.name}</strong><small>{p.kind}</small></span>{manage?<>{p.kind!=='Hidden'&&<button disabled={busy} aria-label={'Remove '+p.name} onClick={()=>action(p)}><X size={18}/></button>}<button disabled={busy} onClick={()=>action(p,true)}>Link</button></>:<button disabled={!!draft} aria-pressed={selected.includes(p.id)} onClick={()=>toggle(p.id)}>{selected.includes(p.id)?<Check/>:'Select'}</button>}</div>):<p>No connections found.</p>}</div></div><footer className="invite-footer">{!manage&&<span>{selected.length} selected</span>}<button className="primary" onClick={close}>Done</button></footer></section></div>;
}
