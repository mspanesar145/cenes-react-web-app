import React from 'react';
import { Plus } from 'lucide-react';
import { Heart } from 'lucide-react';
import { fmtDate } from '../../../utils/shared';
import { fmtTime } from '../../../utils/shared';
import { useAppState } from '../../../app/AppContext';
export default function MeTimePage() {
  const {
    openCreate,
    events,
    openEvent
  } = useAppState();
  return <><div className="page-title"><div><h1>My Me Time</h1><p>Protect time for yourself while keeping details private.</p></div><button className="primary" onClick={() => openCreate('ME_TIME')}><Plus size={17} />Add Me Time</button></div><div className="card"><div className="me-hero"><Heart size={40} /><div><h2>Your time matters</h2><p>Gym, yoga, meditation, reading or anything you love.</p></div></div>{events.filter(e => e.type === 'ME_TIME').map(e => <div className="me-row" key={e.id}><div className="me-icon"><Heart /></div><div><b>{e.title}</b><p>{fmtDate(e.date)} · {fmtTime(e.start)}–{fmtTime(e.end)} · {e.repeat}</p></div><span className="tag">{e.visibility === 'PRIVATE' ? 'Private' : 'Previously shared'}</span><button className="ghost" onClick={() => openEvent(e)}>Details</button></div>)}</div></>;
}
