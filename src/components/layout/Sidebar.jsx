import React from 'react';
import { useAppState } from '../../app/AppContext';
import { CalendarDays, LogOut } from 'lucide-react';
import { logout } from '../../services/api';
import { setPeople } from '../../utils/shared';
export default function Sidebar() {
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
    clearImageJobs,
    setSent,
    setOtp
  } = useAppState();
  return <aside className={'sidebar ' + (mobileNav ? 'show' : '')}><div className="brand"><img src="/cenes-logo.png" alt="Cenes" /><strong>Cenes</strong></div><div className="sidebar-role">{role === 'ADMIN' ? 'ADMIN WORKSPACE' : 'YOUR WORKSPACE'}</div><nav>{menu.map(([key, label, Icon]) => <button key={key} className={screen === key ? 'nav-active' : ''} onClick={() => {window.dispatchEvent(new Event('cenes:close-notifications'));key === 'create' ? openCreate() : go(key);}}><Icon size={19} />{label}</button>)}</nav><div className="side-bottom"><div className="side-promo"><CalendarDays size={29} /><b>Connect. Plan. Celebrate.</b><small>Your events, beautifully organized.</small></div><button onClick={() => {
        clearImageJobs();
        logout();
        setProfile(null);
        setEvents([]);
        setPeople([]);
        imageUrls.current.forEach(URL.revokeObjectURL);
        imageUrls.current = [];
        setSent(false);
        setOtp('');
        go('dashboard');
      }}><LogOut size={18} />Sign out</button></div></aside>;
}
