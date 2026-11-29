import React from 'react';
import { useAppState } from '../../app/AppContext';
import { Menu, Search, Bell, Shield } from 'lucide-react';
import Avatar from '../common/Avatar';
export default function Header() {
  const {
    mobileNav,
    setMobileNav,
    search,
    setSearch,
    screen,
    role,
    go,
    notify,
    profile
  } = useAppState();
  return <header className="topbar"><button className="iconbtn hamburger" onClick={() => setMobileNav(!mobileNav)}><Menu /></button><div className="top-search"><Search size={18} /><input placeholder="Search events..." value={search} onChange={e => setSearch(e.target.value)} onFocus={() => {
        if (screen !== 'events' && role !== 'ADMIN') go('events');
      }} /></div><div className="top-actions"><button className="iconbtn" onClick={() => notify('Notifications are not available yet.')}><Bell size={19} /></button><button className="user-menu" onClick={() => go('profile')}><Avatar id={profile?.userId} size={35} /><span>{role === 'ADMIN' ? 'Admin' : profile?.displayName || 'Member'}</span><Shield size={15} /></button></div></header>;
}
