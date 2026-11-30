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
export default function FriendsDialog() {
  const { friendModal, friendQuery, setFriendQuery, profile, draft, form, setForm, setFriendModal } = useAppState();
  const [results, setResults] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);
  useEffect(() => {
    if (!friendModal) return;
    setFriendQuery(''); setResults([]); setError(''); setSearched(false); setBusy(false);
  }, [friendModal]);
  useEffect(() => {
    if (!friendModal) return;
    const close = e => { if (e.key === 'Escape') setFriendModal(false); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [friendModal, setFriendModal]);
  useEffect(() => {
    if (!friendModal) return;
    let active = true;
    const digits = friendQuery.replace(/[\s()+-]/g, '');
    setResults([]); setSearched(false); setError(''); setBusy(false);
    if (!/^[0-9]{5,15}$/.test(digits)) {
      if (digits.length >= 5) setError('Enter 5 to 15 phone digits.');
      return;
    }
    setBusy(true);
    const timer = setTimeout(() => {
      api.searchFriends(digits).then(list => {
        if (active) { setResults(remember(list)); setSearched(true); }
      }).catch(e => {
        if (active) setError(e.status === 429 ? 'Too many searches. Please wait a minute.' : 'Unable to search registered users. Please try again.');
      }).finally(() => { if (active) setBusy(false); });
    }, 400);
    return () => { active = false; clearTimeout(timer); };
  }, [friendModal, friendQuery]);
  if (!friendModal) return null;
  const selected = form.members.filter(id => id !== profile.userId);
  const visible = results.filter(p => p.id !== profile.userId);
  const toggle = id => setForm(f => ({ ...f, members: f.members.includes(id) ? f.members.filter(x => x !== id) : [...f.members, id] }));
  return <div className="modal-shade" onClick={() => setFriendModal(false)}><section className="card cenes-modal invite-dialog" role="dialog" aria-modal="true" aria-labelledby="invite-title" onClick={e => e.stopPropagation()}>
    <header className="invite-header"><div className="invite-emblem"><Users size={25}/></div><button className="invite-close" aria-label="Close" onClick={() => setFriendModal(false)}><X size={22}/></button><h2 id="invite-title">Invite friends</h2><p>Bring your favourite people together.</p></header>
    <div className="invite-body"><h3 className="invite-find-title"><UserRoundPlus size={20}/> Find people</h3>
    <div className="invite-search"><div className="invite-input"><Search size={21}/><input autoFocus aria-label="Phone number" type="tel" placeholder="Enter at least 5 digits" maxLength={40} value={friendQuery} onChange={e => { setFriendQuery(e.target.value); setResults([]); setSearched(false); setError(''); }}/></div></div>
    <p className="invite-hint">Search by partial or full phone number. Country code is optional.</p>
    {selected.length > 0 && <div className="invite-chips">{selected.map(id => <button key={id} disabled={!!draft} onClick={() => toggle(id)}><Avatar id={id} size={23}/>{people.find(p => p.id === id)?.name || 'Member'}{!draft && <X size={14}/>}</button>)}</div>}
    <div className="invite-results" aria-live="polite">{busy ? <p className="invite-empty">Loading people…</p> : error ? <p role="alert" className="invite-error">{error}</p> : visible.length ? visible.map(p => <button key={p.id} className={'invite-person ' + (selected.includes(p.id) ? 'selected' : '')} disabled={!!draft} onClick={() => toggle(p.id)} aria-pressed={selected.includes(p.id)}><Avatar id={p.id} size={46}/><span><strong>{p.name}</strong><small>Registered on Cenes</small></span><span className="invite-check">{selected.includes(p.id) && <Check size={17}/>}</span></button>) : <div className="invite-empty"><UserRoundPlus size={30}/><strong>{searched ? 'No matching registered user' : 'Find someone on Cenes'}</strong><small>Enter at least 5 digits to get started.</small></div>}</div>{draft && <p className="invite-hint">Existing members are retained during editing.</p>}</div>
    <footer className="invite-footer"><span><strong>{selected.length}</strong> selected</span><button className="primary" onClick={() => setFriendModal(false)}>Done <Check size={18}/></button></footer>
  </section></div>;
}
