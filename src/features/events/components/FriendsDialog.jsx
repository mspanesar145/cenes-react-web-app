import React from 'react';
import { people } from '../../../utils/shared';
import Avatar from '../../../components/common/Avatar';
import { useAppState } from '../../../app/AppContext';
export default function FriendsDialog() {
  const {
    friendModal,
    friendQuery,
    setFriendQuery,
    profile,
    draft,
    form,
    setForm,
    setFriendModal
  } = useAppState();
  return friendModal && <div className="modal-shade"><div className="card cenes-modal" role="dialog" aria-modal="true" aria-label="Invite members"><h3>Invite members</h3><input autoFocus placeholder="Search friends" value={friendQuery} onChange={e => setFriendQuery(e.target.value)} /><div className="friend-scroll checklist">{people.filter(p => p.id !== profile.userId && p.name.toLowerCase().includes(friendQuery.toLowerCase())).map(p => <label key={p.id}><input type="checkbox" disabled={!!draft} checked={form.members.includes(p.id)} onChange={e => setForm(f => ({
            ...f,
            members: e.target.checked ? [...f.members, p.id] : f.members.filter(x => x !== p.id)
          }))} /><Avatar id={p.id} size={28} />{p.name}</label>)}</div>{draft && <p className="muted">Existing members are retained during editing.</p>}<button className="primary wide" onClick={() => setFriendModal(false)}>Done</button></div></div>;
}
