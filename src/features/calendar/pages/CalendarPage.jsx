import React from 'react';
import { iso } from '../../../utils/shared';
import { fmtTime } from '../../../utils/shared';
import { Plus } from 'lucide-react';
import { ChevronLeft } from 'lucide-react';
import { ChevronRight } from 'lucide-react';
import { today } from '../../../utils/shared';
import { fmtDate } from '../../../utils/shared';
import { Heart } from 'lucide-react';
import { CalendarDays } from 'lucide-react';
import { Settings } from 'lucide-react';
import { useAppState } from '../../../app/AppContext';
export default function CalendarPage() {
  const {
    month,
    calDate,
    calendarView,
    timelineEvents,
    showMeTime,
    openEvent,
    openCreate,
    setMonth,
    setCalendarView,
    setShowMeTime,
    setCalDate,
    calendarSources,
    notify
  } = useAppState();
  const year = month.getFullYear(),
    mon = month.getMonth(),
    days = new Date(year, mon + 1, 0).getDate(),
    offset = new Date(year, mon, 1).getDay();
  const selectedDate = new Date(calDate + 'T12:00:00');
  const monday = new Date(selectedDate);
  monday.setDate(selectedDate.getDate() - (selectedDate.getDay() + 6) % 7);
  const dates = calendarView === 'Day' ? [calDate] : calendarView === 'Week' ? Array.from({
    length: 7
  }, (_, i) => {
    let d = new Date(monday);
    d.setDate(d.getDate() + i);
    return iso(d);
  }) : [];
  const dayEvents = d => timelineEvents.filter(e => e.status !== 'CANCELLED' && e.date === d && (showMeTime || e.type !== 'ME_TIME')).sort((a, b) => a.start.localeCompare(b.start));
  const eventChip = e => <button key={e.id} className={'agenda-chip ' + (e.type === 'ME_TIME' ? 'me' : '')} onClick={() => openEvent(e)} title={`${e.title} · ${fmtTime(e.start)}`}><span>{fmtTime(e.start)}</span> {e.title}</button>;
  return <><div className="page-title"><div><h1>My Calendar</h1><p>Your events, Me Time and connected calendars in one place.</p></div><button type="button" className="primary event-icon-action" aria-label="Create event" title="Create event" onClick={() => openCreate()}><Plus size={24} aria-hidden="true" /></button></div><div className="calendar-workspace"><div className="card"><div className="cal-toolbar"><div className="cal-head"><button className="iconbtn" onClick={() => setMonth(new Date(year, mon - 1, 1))}><ChevronLeft size={18} /></button><h3>{month.toLocaleString('en-IN', {
                month: 'long',
                year: 'numeric'
              })}</h3><button className="iconbtn" onClick={() => setMonth(new Date(year, mon + 1, 1))}><ChevronRight size={18} /></button></div><div className="view-switch">{['Month', 'Week', 'Day'].map(v => <button key={v} className={calendarView === v ? 'chosen' : ''} onClick={() => setCalendarView(v)}>{v}</button>)}</div></div><div className="calendar-options"><label><input type="checkbox" checked={showMeTime} onChange={e => setShowMeTime(e.target.checked)} /> Show Me Time</label><button className="linkbtn" onClick={() => {
            setCalDate(iso(today));
            setMonth(new Date(today.getFullYear(), today.getMonth(), 1));
          }}>Today</button></div>{calendarView === 'Month' ? <div className="schedule-month"><div className="month-head">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <span key={d}>{d}</span>)}</div><div className="month-cells">{Array.from({
              length: offset
            }, (_, i) => <div className="month-empty" key={'empty' + i} />)}{Array.from({
              length: days
            }, (_, i) => {
              const d = iso(new Date(year, mon, i + 1));
              const ev = dayEvents(d);
              return <div key={d} className={'month-cell ' + (d === calDate ? 'selected' : '')}><button className="date-number" onClick={() => setCalDate(d)}>{i + 1}</button>{ev.slice(0, 3).map(eventChip)}{ev.length > 3 && <button className="more-events" onClick={() => setCalDate(d)}>+{ev.length - 3} more</button>}</div>;
            })}</div></div> : <div className={'agenda-grid ' + (calendarView === 'Day' ? 'single' : '')}>{dates.map(d => <div className="agenda-day" key={d}><button onClick={() => {
              setCalDate(d);
              setMonth(new Date(d + 'T12:00:00'));
            }}><b>{new Date(d + 'T12:00:00').toLocaleDateString('en-IN', {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short'
                })}</b></button>{dayEvents(d).map(eventChip)}{!dayEvents(d).length && <small>No events</small>}</div>)}</div>}</div><div className="calendar-right"><div className="card"><h3>{fmtDate(calDate)}</h3><p className="muted">Scheduled activities</p>{dayEvents(calDate).map(e => <button className="schedule-entry" key={e.id} onClick={() => openEvent(e)}><span className={e.type === 'ME_TIME' ? 'me-marker' : 'event-marker'} /><span><b>{e.title}</b><small>{fmtTime(e.start)} – {fmtTime(e.end)} · {e.type === 'ME_TIME' ? 'Me Time' : 'Event'}</small></span><ChevronRight size={16} /></button>)}{!dayEvents(calDate).length && <p className="muted">Nothing scheduled for this day.</p>}<button className="ghost wide" onClick={() => openCreate('ME_TIME')}><Heart size={16} />Add Me Time</button></div><div className="card"><h3>Connected calendars</h3>{[['google', 'Google Calendar'], ['outlook', 'Microsoft Outlook']].map(([key, label]) => <div className="connection-summary" key={key}><CalendarDays size={18} /><span>{label}</span><b className={calendarSources[key].connected ? 'connected' : 'muted'}>{calendarSources[key].connected ? 'Demo linked' : 'Not linked'}</b></div>)}<button className="ghost wide" onClick={() => notify('Calendar connections are not available yet.')}><Settings size={16} />Manage connections</button><p className="muted note">External events appear here after real calendar integration. The demo does not fetch Google or Outlook data.</p></div></div></div></>;
}
