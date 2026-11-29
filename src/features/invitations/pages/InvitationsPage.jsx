import React from 'react';
import { Mail } from 'lucide-react';
import { fmtDate } from '../../../utils/shared';
import { useAppState } from '../../../app/AppContext';
export default function InvitationsPage() {
  const {
    events
  } = useAppState();
  return <><div className="page-title"><div><h1>My Invitations</h1><p>Preview and share event invitation cards.</p></div></div><div className="card">{events.filter(e => e.type === 'EVENT').map(e => <div className="me-row" key={e.id}><Mail size={21} /><div><b>{e.title}</b><p>{fmtDate(e.date)}</p></div></div>)}</div></>;
}
