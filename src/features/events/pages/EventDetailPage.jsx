import React from 'react';
import InvitationActions from '../components/InvitationActions';
import { fmtDate } from '../../../utils/shared';
import { fmtTime } from '../../../utils/shared';
import { Edit3 } from 'lucide-react';
import { CalendarDays } from 'lucide-react';
import Avatar from '../../../components/common/Avatar';
import { name } from '../../../utils/shared';
import { MapPin } from 'lucide-react';
import { Clock } from 'lucide-react';
import { Lock } from 'lucide-react';
import ChatPanel from '../../chat/components/ChatPanel';
import { Share2 } from 'lucide-react';
import { api } from '../../../services/api';
import { Trash2 } from 'lucide-react';
import { useAppState } from '../../../app/AppContext';
export default function EventDetailPage() {
  const {
    event,
    go,
    profile,
    openCreate,
    detailTab,
    setDetailTab,
    chats,
    message,
    setMessage,
    setChats,
    shareEvent,
    setEvents,
    notify,
    imageStatus,
    retryImage
  } = useAppState();
  return !event ? <p>Event not found.</p> : <><div className="page-title"><div><button className="linkbtn" onClick={() => go('events')}>← My Events</button><h1>{event.title}</h1><p>{fmtDate(event.date)} · {fmtTime(event.start)}–{fmtTime(event.end)}</p></div><div className="actions">{event.owner === profile?.userId && <button className="primary" onClick={() => openCreate(event.type, event)}><Edit3 size={16} />Edit</button>}</div></div><div className="detail-grid"><div><div className="card detail-cover">{event.image ? <img src={event.image} alt="Event cover" /> : <div className="placeholder-cover"><CalendarDays size={60} /><span>{event.type === 'ME_TIME' ? 'Personal time' : 'Cenes event'}</span></div>}{imageStatus[event.id] && <div className="cover-upload-status" role="status">{imageStatus[event.id] === 'uploading' ? <><span className="spinner" /> Uploading cover image…</> : <>Cover upload or preview failed. <button className="linkbtn" onClick={() => retryImage(event.id)}>Retry</button></>}</div>}<div className="detail-info"><InvitationActions e={event}/><div className="host"><Avatar id={event.owner} owner size={47} /><div><strong>Hosted by {name(event.owner)}</strong><small>Event owner</small></div></div>{event.type !== 'ME_TIME' && <p><MapPin size={17} />{event.location || 'Location not set'}</p>}<p><Clock size={17} />{fmtDate(event.date)} · {fmtTime(event.start)}–{fmtTime(event.end)}</p><p><Lock size={17} />{event.visibility === 'PRIVATE' ? 'Private Me Time' : 'Members only'}</p></div></div><div className="card"><div className="tabs">{['about', 'members'].map(t => <button key={t} className={detailTab === t ? 'active' : ''} onClick={() => setDetailTab(t)}>{t === 'about' ? 'About' : t === 'members' ? 'Members' : 'Event Chat'}</button>)}</div>{detailTab === 'about' ? <><h3>About this {event.type === 'ME_TIME' ? 'activity' : 'event'}</h3><p>{event.description || 'No description provided.'}</p><p className="muted">Repeat: {event.repeat}</p></> : detailTab === 'members' ? <div className="member-list">{event.members.map(id => <div key={id}><Avatar id={id} owner={id === event.owner} /><b>{name(id)}</b>{id === event.owner && <span className="tag">Owner</span>}<span className="tag">{event.memberRows?.find(m => m.userId === id)?.invitationStatus || event.memberRows?.find(m => m.userId === id)?.status || 'Unknown'}</span></div>)}</div> : <ChatPanel eventId={event.id} chats={chats} message={message} setMessage={setMessage} onSend={() => {
            if (!message.trim()) return;
            setChats(old => ({
              ...old,
              [event.id]: [...(old[event.id] || []), {
                user: profile?.userId,
                text: message.trim(),
                at: new Date().toLocaleTimeString('en-IN', {
                  hour: '2-digit',
                  minute: '2-digit'
                })
              }]
            }));
            setMessage('');
          }} />}</div></div><div className="card"><h3>Quick actions</h3>{event.owner === profile?.userId && event.type !== 'ME_TIME' && event.visibility !== 'PRIVATE' && <button className="ghost wide" onClick={() => shareEvent(event)}><Share2 size={16} />Share Link</button>}{event.owner === profile?.userId && event.type !== 'ME_TIME' && <button className="ghost wide" onClick={async()=>{if(confirm('Disable the public invitation link?')) try {await api.revokeInvitation(event.id);notify('Invitation link disabled');} catch {notify('Unable to disable link');}}}>Disable invitation link</button>}{event.owner === profile?.userId && <button className="dangerbtn wide" onClick={() => {
          if (confirm('Delete this event?')) {
            api.remove(event.id).then(() => {
              setEvents(old => old.filter(e => e.id !== event.id));
              go('events');
              notify('Event removed');
            }).catch(() => notify('Unable to delete event.'));
          }
        }}><Trash2 size={16} />Delete event</button>}</div></div></>;
}
