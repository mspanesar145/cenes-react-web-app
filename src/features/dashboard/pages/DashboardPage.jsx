import React from 'react';
import { invitationStatus } from '../../events/components/InvitationActions';
import { Plus } from 'lucide-react';
import { Users } from 'lucide-react';
import { CalendarDays } from 'lucide-react';
import { BarChart3 } from 'lucide-react';
import { MessageCircle } from 'lucide-react';
import { CheckCircle2 } from 'lucide-react';
import { Shield } from 'lucide-react';
import { CalendarCheck } from 'lucide-react';
import { Clock } from 'lucide-react';
import { Heart } from 'lucide-react';
import EventCard from '../../events/components/EventCard';
import { CalendarPlus } from 'lucide-react';
import AvailabilityCalendar from '../../availability/components/AvailabilityCalendar';
import { iso } from '../../../utils/shared';
import { today } from '../../../utils/shared';
import { fmtTime } from '../../../utils/shared';
import { useAppState } from '../../../app/AppContext';
export default function DashboardPage() {
  const {
    role,
    profile,
    openCreate,
    events, timelineEvents,
    isPast,
    setFilter,
    go,
    openEvent
  } = useAppState();
  const pending = events.filter(e => !isPast(e)&&e.status !== 'CANCELLED' && e.owner !== profile?.userId && ['PENDING','TENTATIVE'].includes(invitationStatus(e, profile?.userId)));
  return <><div className="welcome"><div><h1>{role === 'ADMIN' ? 'Cenes Administration' : 'Good afternoon! 👋'}</h1><p>{role === 'ADMIN' ? 'Manage the Cenes platform with role-based access.' : 'Here’s what’s happening with your events today.'}</p></div>{role !== 'ADMIN' && <button type="button" className="primary create-labelled" aria-label="Create event" title="Create event" onClick={() => openCreate()}><Plus size={20} aria-hidden="true" /> Create Event</button>}</div>{role === 'ADMIN' ? <><div className="stats">{[['Registered Users', '1,248', Users], ['Active Events', '86', CalendarDays], ['New Signups (7d)', '52', BarChart3], ['Platform Messages', '3,412', MessageCircle]].map(([t, n, I]) => <div className="stat" key={t}><I /><strong>{n}</strong><span>{t}</span></div>)}</div><div className="card"><h3>Admin overview</h3><p className="muted">This is a separate demo admin area. Numbers are illustrative, not live analytics.</p><div className="admin-grid"><div><h4>Recent signups</h4>{['New account created', 'Email verification completed', 'New profile activated'].map(t => <p className="activity" key={t}><CheckCircle2 size={16} />{t}</p>)}</div><div><h4>Platform status</h4><p className="activity"><CheckCircle2 size={16} />All demo services simulated</p><p className="activity"><Shield size={16} />Admin-only navigation</p></div></div></div></> : <><div className="stats">{[['Total Events', events.filter(e => e.status !== 'CANCELLED' && e.type === 'EVENT').length, CalendarDays], ['Upcoming', events.filter(e => e.status !== 'CANCELLED' && e.type === 'EVENT' && !isPast(e)).length, CalendarCheck], ['Past Events', events.filter(e => e.status !== 'CANCELLED' && e.type === 'EVENT' && isPast(e)).length, Clock], ['Me Time', events.filter(e => e.status !== 'CANCELLED' && e.type === 'ME_TIME').length, Heart]].map(([t, n, I]) => <div className="stat" key={t}><I /><strong>{n}</strong><span>{t}</span></div>)}</div>{pending.length > 0 && <div className="card pending-invitations"><div className="section-head"><h3>Pending Invitations ({pending.length})</h3><button className="linkbtn" onClick={() => {setFilter('Pending'); go('events');}}>View invited events →</button></div><p className="muted">Respond to events you have been invited to.</p>{pending.map(e => <EventCard key={e.id} e={e}/>)}</div>}<div className="dash-grid"><div><div className="card"><div className="section-head"><h3>Upcoming events</h3><button className="linkbtn" onClick={() => {
                setFilter('All');
                go('events');
              }}>View all →</button></div>{timelineEvents.filter(e => e.type === 'EVENT' && !isPast(e)).sort((a,b)=>Date.parse(a.startTime)-Date.parse(b.startTime)).slice(0, 3).map(e => <EventCard key={e.id} e={e} />)}{timelineEvents.filter(e => e.type === 'EVENT' && !isPast(e)).sort((a,b)=>Date.parse(a.startTime)-Date.parse(b.startTime)).length === 0 && <p className="muted">No upcoming events yet.</p>}</div><div className="quick"><h3>Quick actions</h3><div><button onClick={() => openCreate()}><CalendarPlus />Create event</button><button onClick={() => openCreate('ME_TIME')}><Heart />Add Me Time</button><button onClick={() => go('calendar')}><CalendarDays />My calendar</button></div></div></div><div><div className="card"><div className="section-head"><h3>My Calendar</h3><button className="linkbtn" onClick={() => go('calendar')}>Open calendar →</button></div>{<AvailabilityCalendar />}</div><div className="card schedule"><h3>Today’s schedule</h3>{timelineEvents.filter(e => e.date === iso(today)).length ? timelineEvents.filter(e => e.date === iso(today)).map(e => <p key={e.id} onClick={() => openEvent(e)}>{fmtTime(e.start)} · {e.title}</p>) : <p className="muted">No events today. Enjoy your free time!</p>}</div></div></div></>}</>;
}
