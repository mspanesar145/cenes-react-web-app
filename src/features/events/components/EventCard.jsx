import React from 'react';
import InvitationActions from './InvitationActions';
import { CalendarDays } from 'lucide-react';
import { fmtDate } from '../../../utils/shared';
import { fmtTime } from '../../../utils/shared';
import { MapPin } from 'lucide-react';
import Avatar from '../../../components/common/Avatar';
import { ChevronRight } from 'lucide-react';
import { useAppState } from '../../../app/AppContext';
export default function EventCard({
  e
}) {
  const {
    openEvent,
    isPast,
    imageStatus,
    retryImage
  } = useAppState();
  return <div className="event-card clickable" key={e.id} tabIndex={0} role="link" onClick={() => openEvent(e)} onKeyDown={x => {
    if (x.target === x.currentTarget && ['Enter', ' '].includes(x.key)) {
      x.preventDefault();
      openEvent(e);
    }
  }}><div className="event-thumb"><img src={e.image||"/default-invitation.jpg"} alt="" onError={x=>{x.currentTarget.src="/default-invitation.jpg"}}/></div><div className="event-body">{imageStatus[e.id] && <div className="cover-upload-status" role="status">{imageStatus[e.id] === 'uploading' ? <><span className="spinner" /> Uploading image…</> : <>Cover unavailable. <button className="linkbtn" onClick={x => {x.stopPropagation(); retryImage(e.id);}}>Retry</button></>}</div>}<div className="event-title"><b onClick={() => openEvent(e)}>{e.title}</b><span className={'tag ' + (e.status==='CANCELLED'||isPast(e) ? 'neutral' : 'success')}>{e.status==='CANCELLED'?'Cancelled':isPast(e) ? 'Completed' : 'Upcoming'}</span></div><p><CalendarDays size={14} />{fmtDate(e.date)} · {fmtTime(e.start)}–{e.endDate&&e.endDate!==e.date?fmtDate(e.endDate)+' · ':''}{fmtTime(e.end)}</p>{e.type !== 'ME_TIME' && <p><MapPin size={14} />{e.location || 'Online / TBD'}</p>}<div className="event-bottom"><div className="avatar-stack">{e.members.slice(0, 4).map(id => <Avatar key={id} id={id} size={31} owner={id === e.owner} />)}{e.members.length > 4 && <span className="more">+{e.members.length - 4}</span>}</div><div className="event-actions"><button title="Details" onClick={x => {
            x.stopPropagation();
            openEvent(e);
          }}><ChevronRight size={18} /></button></div></div><InvitationActions e={e}/></div></div>;
}
