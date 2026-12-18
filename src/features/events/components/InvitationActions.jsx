import React from 'react';
import { Check, X } from 'lucide-react';
import { useAppState } from '../../../app/AppContext';
export function invitationStatus(e, uid) {
  const row = e.memberRows?.find(m => m.userId === uid);
  return e.myInvitationStatus || row?.invitationStatus || row?.status;
}
export default function InvitationActions({e}) {
  const {profile, respondToEvent, rsvpBusy} = useAppState();
  if (e.status === 'CANCELLED' || !profile || e.owner === profile.userId) return null;
  const status = invitationStatus(e, profile.userId);
  const busy = rsvpBusy[e.id];
  return <div className="rsvp-panel" onClick={x => x.stopPropagation()}>
    <span className={'rsvp-label ' + (status === 'ACCEPTED' ? 'accepted' : '')}>{status === 'ACCEPTED' ? 'Attending · Accepted' : status === 'PENDING' ? 'Invitation · Awaiting response' : status === 'TENTATIVE' ? 'Invitation · Tentative' : status === 'DECLINED' ? 'Invitation declined' : 'Invited event · Status unavailable'}</span>
    {Date.parse(e.endTime)>Date.now() && ['PENDING','TENTATIVE','ACCEPTED'].includes(status) && <div className="rsvp-buttons">
      {status !== 'ACCEPTED' && <button type="button" className="primary" disabled={busy} onClick={() => respondToEvent(e,'ACCEPTED')}><Check size={16}/>Accept</button>}
      {status !== 'TENTATIVE' && <button type="button" className="ghost" disabled={busy} onClick={()=>respondToEvent(e,'TENTATIVE')}>Tentative</button>}<button type="button" className="ghost" disabled={busy} onClick={() => respondToEvent(e,'DECLINED')}><X size={16}/>Reject</button>
    </div>}{busy && <small role="status">Saving response…</small>}
  </div>;
}
