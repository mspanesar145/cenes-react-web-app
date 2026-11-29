import React from 'react';
import { fmtDate } from '../../../utils/shared';
import { fmtTime } from '../../../utils/shared';
import Avatar from '../../../components/common/Avatar';
import { name } from '../../../utils/shared';
import { useAppState } from '../../../app/AppContext';
export default function MemberAvailability() {
  const {
    memberFilter,
    setMemberFilter,
    calDate,
    start,
    end,
    ids,
    availability
  } = useAppState();
  return <div className="card"><div className="section-head"><h3>Member availability</h3><div className="pills">{['All', 'Free', 'Busy'].map(x => <button className={memberFilter === x ? 'pill chosen' : 'pill'} key={x} onClick={() => setMemberFilter(x)}>{x}</button>)}</div></div><p className="muted">{fmtDate(calDate)} · {fmtTime(start)}–{fmtTime(end)}</p><div className="member-grid">{ids.filter(id => memberFilter === 'All' || (availability(calDate, start, end, id) === 'AVAILABLE' ? 'Free' : availability(calDate, start, end, id) === 'BUSY' ? 'Busy' : 'Unknown') === memberFilter).map(id => {
        let status = availability(calDate, start, end, id),
          free = status === 'AVAILABLE';
        return <div className="member" key={id}><span className={'availability-avatar ' + (status ? free ? 'free' : 'busy' : '')}><Avatar id={id} size={53} /><b>{status ? free ? '✓' : '×' : '?'}</b></span><strong>{name(id).split(' ')[0]}</strong><small className={free ? 'good' : 'bad'}>{status ? free ? 'Free' : 'Busy' : 'Unknown'}</small></div>;
      })}</div></div>;
}
