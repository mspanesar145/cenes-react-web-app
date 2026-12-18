import React from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import EventCard from '../components/EventCard';
import { useAppState } from '../../../app/AppContext';
export default function EventsPage() {
  const {
    openCreate,
    filter,
    setFilter,
    invitationCounts, viewEvents, refreshEvents, refreshingEvents
  } = useAppState();
  return <><div className="page-title"><div><h1>My Events</h1><p>Manage upcoming and past events, and open event chats.</p></div><button type="button" className="primary create-labelled" aria-label="Create event" title="Create event" onClick={() => openCreate()}><Plus size={20} aria-hidden="true" /> Create Event</button></div><div className="card"><div className="section-head"><h3>Event invitations</h3><button className="ghost" onClick={refreshEvents} disabled={refreshingEvents}><RefreshCw size={16}/>{refreshingEvents?"Refreshing…":"Refresh events"}</button></div><div className="tabs">{['Accepted','Pending','Declined','Upcoming', 'Past', 'Mine', 'Invited', 'Cancelled', 'All'].map(x => <button key={x} className={filter === x ? 'active' : ''} onClick={() => setFilter(x)}>{x in invitationCounts ? x+' ('+invitationCounts[x]+')' : x === 'Mine' ? 'Created by me' : x === 'Past' ? 'Past Events' : x === 'Invited' ? 'Invited Events' : x}</button>)}</div><div className="event-list">{viewEvents.length ? viewEvents.map(e => <EventCard key={e.id} e={e} />) : <div className="empty">No events in this category.</div>}</div></div></>;
}
