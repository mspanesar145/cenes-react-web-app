import React from 'react';
import { CalendarDays } from 'lucide-react';
import { CalendarCheck } from 'lucide-react';
import { useAppState } from '../../../app/AppContext';
export default function ConnectionsPage() {
  const {
    setCalendarSources,
    go,
    calendarSources,
    notify
  } = useAppState();
  const providers = [{
    key: 'google',
    title: 'Google Calendar',
    subtitle: 'Personal and work calendars',
    calendars: ['Personal', 'Work', 'Family']
  }, {
    key: 'outlook',
    title: 'Microsoft Outlook',
    subtitle: 'Microsoft 365 / Outlook.com',
    calendars: ['Calendar', 'Work', 'Shared']
  }];
  const change = (key, patch) => setCalendarSources(old => ({
    ...old,
    [key]: {
      ...old[key],
      ...patch
    }
  }));
  return <><div className="page-title"><div><h1>Connected Calendars</h1><p>Connect your Google and Outlook calendars to avoid scheduling conflicts.</p></div><button className="ghost" onClick={() => go('calendar')}><CalendarDays size={17} />My Calendar</button></div><div className="integration-banner"><CalendarCheck size={32} /><div><h3>One calendar for your whole schedule</h3><p>Import external events, show busy times in availability checks, and optionally export Cenes events to your chosen calendar.</p></div></div><div className="provider-grid">{providers.map(pr => {
        const state = calendarSources[pr.key];
        return <div className="card provider-card" key={pr.key}><div className="provider-head"><div className={'provider-symbol ' + pr.key}>{pr.key === 'google' ? 'G' : 'O'}</div><div><h3>{pr.title}</h3><p className="muted">{pr.subtitle}</p></div><span className={'tag ' + (state.connected ? 'success' : 'neutral')}>{state.connected ? 'Demo connected' : 'Not connected'}</span></div><p className="muted">{state.connected ? 'Connection simulated in this browser. No account access was granted.' : 'Link your account to import availability and display external events alongside Cenes events.'}</p><button className={state.connected ? 'ghost wide' : 'primary wide'} onClick={() => {
            change(pr.key, {
              connected: !state.connected
            });
            notify(state.connected ? 'Demo connection removed' : 'Demo connection enabled — no OAuth or external sync performed');
          }}>{state.connected ? 'Disconnect demo' : 'Simulate connection'}</button>{state.connected && <div className="provider-options"><h4>Calendar selection</h4>{pr.calendars.map(c => <label key={c}><input type="checkbox" checked={state.selected.includes(c)} onChange={e => change(pr.key, {
                selected: e.target.checked ? [...state.selected, c] : state.selected.filter(x => x !== c)
              })} />{c}</label>)}<h4>Sync direction</h4><label><input type="checkbox" checked={state.import} onChange={e => change(pr.key, {
                import: e.target.checked
              })} />Import external events into Cenes</label><label><input type="checkbox" checked={state.export} onChange={e => change(pr.key, {
                export: e.target.checked
              })} />Export Cenes events to this calendar</label><p className="muted note">These are saved demo preferences only. No external events are read or written.</p></div>}</div>;
      })}</div><div className="card"><h3>How sync will work after API integration</h3><p><b>Import:</b> Show events from selected Google/Outlook calendars, including busy blocks. Private external event details remain hidden from other Cenes members.</p><p><b>Export:</b> Send events created in Cenes to the selected provider calendar when enabled.</p><p><b>Security:</b> Use OAuth authorization, secure token storage in Calendar Service, and disconnect/revoke support. The demo never asks for Google or Microsoft credentials.</p></div></>;
}
