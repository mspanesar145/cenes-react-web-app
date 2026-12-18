import AiPage from '../../features/ai/AiPage';
import InvitationsPage from '../../features/invitations/pages/InvitationsPage';
import Header from './Header';
import Sidebar from './Sidebar';
import React from 'react';
import DashboardPage from '../../features/dashboard/pages/DashboardPage';
import AdminPage from '../../features/admin/pages/AdminPage';
import EventsPage from '../../features/events/pages/EventsPage';
import EventFormPage from '../../features/events/pages/EventFormPage';
import EventDetailPage from '../../features/events/pages/EventDetailPage';
import MeTimePage from '../../features/metime/pages/MeTimePage';
import CalendarPage from '../../features/calendar/pages/CalendarPage';
import ConnectionsPage from '../../features/calendar/pages/ConnectionsPage';
import ChatPage from '../../features/chat/pages/ChatPage';
import ProfilePage from '../../features/profile/pages/ProfilePage';
import FriendsDialog from '../../features/events/components/FriendsDialog';
import AlertDialog from '../common/AlertDialog';
import { useAppState } from '../../app/AppContext';
export default function WorkspaceLayout() {

  const {
    mobileNav,
    role,
    menu,
    screen,
    openCreate,
    go,
    setProfile,
    setEvents,
    imageUrls,
    setSent,
    setOtp,
    setMobileNav,
    search,
    setSearch,
    notify,
    profile,
    events,
    saving,
    draft,
    form
  } = useAppState();
  return <div className="app"><Sidebar /><div className="main"><Header /><main className="content">{role!=='ADMIN'&&<div hidden={screen!=='ai'}><AiPage key={profile?.userId} active={screen==='ai'}/></div>}{screen === 'dashboard' ? <DashboardPage /> : role === 'ADMIN' ? <AdminPage /> : screen === 'ai' ? null : screen === 'events' ? <EventsPage /> : screen === 'create' ? <EventFormPage /> : screen === 'detail' ? <EventDetailPage /> : screen === 'metime' ? <MeTimePage /> : screen === 'calendar' ? <CalendarPage /> : screen === 'connections' ? <ConnectionsPage /> : screen === 'chats' ? <ChatPage /> : screen === 'friends' ? <div className="friends-page"><FriendsDialog manage embedded onClose={()=>go('dashboard')}/></div> : screen === 'profile' ? <ProfilePage /> : screen === 'invitations' ? <InvitationsPage /> : <DashboardPage />}</main></div>{screen==='create'&&<FriendsDialog />}{saving && <div className="save-shade" role="status" aria-live="polite"><div className="card save-dialog"><span className="spinner" /><h3>{draft ? 'Updating' : 'Creating'} {form.type === 'ME_TIME' ? 'Me Time' : 'event'}…</h3><p className="muted">Please wait while your changes are saved.</p></div></div>}{<AlertDialog />}</div>;
}
