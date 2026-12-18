import React from 'react';
import AdaptiveEventImage from '../components/AdaptiveEventImage';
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
import LiveChat from '../../chat/components/LiveChat';
import LifecycleActions from '../components/LifecycleActions';
import ShareInvitationButton from '../components/ShareInvitationButton';
import { api } from '../../../services/api';
import { Trash2 } from 'lucide-react';
import { useAppState } from '../../../app/AppContext';
export default function EventDetailPage() {
  const {
    event, detailOrigin,
    go,
    profile,
    openCreate,
    detailTab,
    setDetailTab,
    setEvents,
    notify,
    imageStatus,
    retryImage
  } = useAppState();
  const [orientation,setOrientation]=React.useState("landscape");
  React.useEffect(()=>setOrientation("landscape"),[event?.id,event?.image]);
  return !event ? <p>Event not found.</p> : <><div className="page-title"><div><button className="linkbtn" onClick={() => go(detailOrigin||'events')}>← {detailOrigin==='ai'?'AI Assistant':'My Events'}</button><h1>{event.title}</h1><p>{fmtDate(event.date)} · {fmtTime(event.start)}–{event.endDate&&event.endDate!==event.date?fmtDate(event.endDate)+' · ':''}{fmtTime(event.end)}</p></div><div className="actions">{event.owner === profile?.userId && event.status!=='CANCELLED' && <button type="button" className="primary event-icon-action" aria-label="Edit event" title="Edit event" onClick={() => openCreate(event.type, event)}><Edit3 size={21} aria-hidden="true" /></button>}</div></div><div className={`detail-grid ${event.owner === profile?.userId ? "owner-detail" : "attendee-detail"}`}><div className="detail-main"><div className={`card detail-cover adaptive-detail ${orientation}`}><AdaptiveEventImage key={event.image||event.id} src={event.image} onOrientation={setOrientation} placeholder={event.type==='ME_TIME'?'Personal time':'Cenes event'}/>{imageStatus[event.id] && <div className="cover-upload-status" role="status">{imageStatus[event.id] === 'uploading' ? <><span className="spinner" /> Uploading cover image…</> : <>Cover upload or preview failed. <button className="linkbtn" onClick={() => retryImage(event.id)}>Retry</button></>}</div>}<div className="detail-info">{event.status==='CANCELLED'&&<p className="cancel-banner">Cancelled {event.cancellationReason && `· ${event.cancellationReason}`}</p>}<div className="host"><Avatar id={event.owner} owner size={47} /><div><strong>Hosted by {name(event.owner)}</strong><small>Event owner</small></div></div>{event.type !== 'ME_TIME' && <p><MapPin size={17} />{event.location || 'Location not set'}</p>}<p><Clock size={17} />{fmtDate(event.date)} · {fmtTime(event.start)}–{event.endDate&&event.endDate!==event.date?fmtDate(event.endDate)+' · ':''}{fmtTime(event.end)}</p><p><Lock size={17} />{event.visibility === 'PRIVATE' ? 'Private Me Time' : 'Members only'}</p><InvitationActions e={event}/></div></div><div className="card"><div className="tabs">{(event.type==='ME_TIME'?['about']:['about','members','chat']).map(t => <button key={t} className={detailTab === t ? 'active' : ''} onClick={() => setDetailTab(t)}>{t === 'about' ? 'About' : t === 'members' ? 'Members' : 'Event Chat'}</button>)}</div>{detailTab === 'about' ? <><h3>About this {event.type === 'ME_TIME' ? 'activity' : 'event'}</h3><p>{event.description || 'No description provided.'}</p><p className="muted">Repeat: {event.repeat}</p></> : detailTab === 'members' ? <div className="member-list">{event.members.map(id => <div key={id}><Avatar id={id} owner={id === event.owner} /><b>{name(id)}</b>{id === event.owner && <span className="tag">Owner</span>}<span className="tag">{event.memberRows?.find(m => m.userId === id)?.invitationStatus || event.memberRows?.find(m => m.userId === id)?.status || 'Unknown'}</span></div>)}</div> : <LiveChat key={event.id} eventId={event.id}/>}</div></div>{event.owner === profile?.userId && <div className="card"><h3>Quick actions</h3>{event.status!=='CANCELLED' && event.owner === profile?.userId && event.type !== 'ME_TIME' && event.visibility !== 'PRIVATE' && <ShareInvitationButton key={event.id} event={event}/>}{event.status!=='CANCELLED' && event.owner === profile?.userId && event.type !== 'ME_TIME' && <button className="ghost wide" onClick={async()=>{if(confirm('Disable the public invitation link?')) try {await api.revokeInvitation(event.id);notify('Invitation link disabled');} catch {notify('Unable to disable link');}}}>Disable invitation link</button>}{event.owner===profile?.userId&&<LifecycleActions key={event.id} event={event}/>}</div>}</div></>;
}
