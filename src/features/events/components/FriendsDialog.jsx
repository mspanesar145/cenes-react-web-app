import React, { useEffect, useState } from 'react';
import { Search, Users, UserRoundPlus, X, Check } from 'lucide-react';
import { parsePhoneNumberFromString } from 'libphonenumber-js';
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
export default function FriendsDialog() {
  const { friendModal, friendQuery, setFriendQuery, profile, draft, form, setForm, setFriendModal, country } = useAppState();
  const [results, setResults] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);
  const [generation, setGeneration] = useState(0);
  useEffect(() => {
    if (!friendModal) return;
    setGeneration(0); setFriendQuery(''); setResults([]); setError(''); setSearched(false); setBusy(false);
  }, [friendModal]);
  useEffect(() => {
    if (!friendModal) return;
    const close = e => { if (e.key === 'Escape') setFriendModal(false); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [friendModal, setFriendModal]);
  useEffect(() => {
    if (!friendModal || !generation) return;
    let active = true;
    const phone = parsePhoneNumberFromString(friendQuery.trim(), country || 'IN');
    if (!phone?.isValid()) { setError('Enter a valid phone number. For another country, include its country code.'); return; }
    setBusy(true); setError(''); setResults([]); setSearched(false);
    api.lookup(phone.number).then(list => { if (active) { setResults(remember(list)); setSearched(true); } }).catch(() => { if (active) setError('Unable to search registered users. Please try again.'); }).finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [generation, friendModal, friendQuery, country]);
  if (!friendModal) return null;
  const selected = form.members.filter(id => id !== profile.userId);
  const visible = results.filter(p => p.id !== profile.userId);
  const toggle = id => setForm(f => ({ ...f, members: f.members.includes(id) ? f.members.filter(x => x !== id) : [...f.members, id] }));
  return <div className="modal-shade" onClick={() => setFriendModal(false)}><section className="card cenes-modal invite-dialog" role="dialog" aria-modal="true" aria-labelledby="invite-title" onClick={e => e.stopPropagation()}>
    <header className="invite-header"><div className="invite-emblem"><Users size={25}/></div><button className="invite-close" aria-label="Close" onClick={() => setFriendModal(false)}><X size={22}/></button><h2 id="invite-title">Invite friends</h2><p>Bring your favourite people together.</p></header>
    <div className="invite-body"><h3 className="invite-find-title"><UserRoundPlus size={20}/> Find people</h3>
    <form className="invite-search" onSubmit={e => { e.preventDefault(); setGeneration(n => n + 1); }}><div className="invite-input"><Search size={21}/><input autoFocus aria-label="Phone number" type="tel" placeholder="Enter phone number" value={friendQuery} onChange={e => { setGeneration(0); setFriendQuery(e.target.value); setResults([]); setSearched(false); setError(''); }} disabled={busy}/></div><button className="primary" disabled={busy || !friendQuery.trim()}>Search</button></form>
    <p className="invite-hint">Search using a local phone number ({country || 'IN'}). For international numbers, include the country code.</p>
    {selected.length > 0 && <div className="invite-chips">{selected.map(id => <button key={id} disabled={!!draft} onClick={() => toggle(id)}><Avatar id={id} size={23}/>{people.find(p => p.id === id)?.name || 'Member'}{!draft && <X size={14}/>}</button>)}</div>}
    <div className="invite-results" aria-live="polite">{busy ? <p className="invite-empty">Loading people…</p> : error ? <p role="alert" className="invite-error">{error}</p> : visible.length ? visible.map(p => <button key={p.id} className={'invite-person ' + (selected.includes(p.id) ? 'selected' : '')} disabled={!!draft} onClick={() => toggle(p.id)} aria-pressed={selected.includes(p.id)}><Avatar id={p.id} size={46}/><span><strong>{p.name}</strong><small>Registered on Cenes</small></span><span className="invite-check">{selected.includes(p.id) && <Check size={17}/>}</span></button>) : <div className="invite-empty"><UserRoundPlus size={30}/><strong>{searched ? 'No matching registered user' : 'Find someone on Cenes'}</strong><small>Enter their phone number to get started.</small></div>}</div>{draft && <p className="invite-hint">Existing members are retained during editing.</p>}</div>
    <footer className="invite-footer"><span><strong>{selected.length}</strong> selected</span><button className="primary" onClick={() => setFriendModal(false)}>Done <Check size={18}/></button></footer>
  </section></div>;
}
