import React from 'react';
import { ChevronLeft } from 'lucide-react';
import { ChevronRight } from 'lucide-react';
import { iso } from '../../../utils/shared';
import { useAppState } from '../../../app/AppContext';
export default function AvailabilityCalendar({
  interactive = true
} = {}) {
  const {
    month,
    setMonth,
    screen,
    calBusy,
    predictions,
    calDate,
    setCalDate,
    setForm
  } = useAppState();
  let y = month.getFullYear(),
    m = month.getMonth(),
    days = new Date(y, m + 1, 0).getDate(),
    offset = new Date(y, m, 1).getDay();
  const today = iso(new Date());
  const predictive = screen === 'create';
  const previousDisabled = predictive && iso(new Date(y, m, 1)).slice(0, 7) <= today.slice(0, 7);
  return <div className="calendar"><div className="cal-head"><button className="iconbtn" disabled={previousDisabled} aria-label="Previous month" onClick={() => setMonth(new Date(y, m - 1, 1))}><ChevronLeft size={18} /></button><b>{month.toLocaleString('en-IN', {
          month: 'long',
          year: 'numeric'
        })}</b><button className="iconbtn" onClick={() => setMonth(new Date(y, m + 1, 1))}><ChevronRight size={18} /></button></div><div className="cal-grid">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <small key={d}>{d}</small>)}{Array.from({
        length: offset
      }, (_, i) => <span key={'blank' + i} />)}{Array.from({
        length: days
      }, (_, i) => {
        let d = iso(new Date(y, m, i + 1));
        const past = predictive && d < today;
        let a = predictive && !past && !calBusy ? predictions[d] : undefined;
        let free = a?.availableMembers;
        let status = !a ? '' : a.availabilityPercentage === 0 ? 'none' : a.availabilityPercentage === 100 ? 'all' : 'some';
        return <button key={d} className={'day ' + status + (calDate === d && !past ? ' active' : '') + (past ? ' past' : '')} style={a ? {
          backgroundColor: a.colorCode,
          color: [0, 100].includes(a.availabilityPercentage) ? 'white' : '#222'
        } : {}} onClick={() => {
          setCalDate(d);
          if (screen === 'create') setForm(f => ({
            ...f,
            date: d, endDate: !f.endDate || f.endDate===f.date || f.endDate<d ? d : f.endDate
          }));
        }} disabled={!interactive || past} title={past ? 'Past date unavailable' : a ? `${a.actualAvailabilityPercentage}% available` : 'Availability unknown'}>{i + 1}</button>;
      })}</div><div className="legend">{[[0, '#FF0000'], [25, '#FFFF00'], [50, '#FFA500'], [75, '#39FF14'], [100, '#008000']].map(([n, c]) => <span key={n}><i className="dot" style={{
          background: c
        }} />{n}%</span>)}</div></div>;
}
