import React from 'react';
import { people } from '../../../utils/shared';
import Avatar from '../../../components/common/Avatar';
import { useAppState } from '../../../app/AppContext';
export default function AdminPage() {
  const {
    screen
  } = useAppState();
  return <><div className="page-title"><div><h1>{screen === 'users' ? 'User Management' : screen === 'reports' ? 'Reports' : 'Settings'}</h1><p>Administrative demo area — no production data.</p></div></div><div className="card">{screen === 'users' ? <><h3>Sample users</h3>{people.map(p => <div className="me-row" key={p.id}><Avatar id={p.id} /><b>{p.name}</b><span className="tag success">Active</span></div>)}</> : screen === 'reports' ? <><h3>Sample platform statistics</h3><div className="stats"><div className="stat"><strong>52</strong><span>Last 7 days</span></div><div className="stat"><strong>116</strong><span>Last 15 days</span></div><div className="stat"><strong>208</strong><span>Last 30 days</span></div><div className="stat"><strong>940</strong><span>Last 6 months</span></div></div></> : <><h3>Admin settings</h3><p>Role-based access and audit logs would be configured here when backend APIs are implemented.</p></>}</div></>;
}
