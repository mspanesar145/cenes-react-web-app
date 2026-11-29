import React from 'react';
import Avatar from '../../../components/common/Avatar';
import { Edit3 } from 'lucide-react';
import { UserRound } from 'lucide-react';
import { Check } from 'lucide-react';
import { X } from 'lucide-react';
import { Mail } from 'lucide-react';
import { Bell } from 'lucide-react';
import { CalendarDays } from 'lucide-react';
import { useAppState } from '../../../app/AppContext';
export default function ProfilePage() {
  const {
    profile,
    profileBusy,
    photoInput,
    photoBusy,
    updateProfile,
    editingName,
    displayName,
    setDisplayName,
    setEditingName,
    notify
  } = useAppState();
  return <><div className="page-title"><div><h1>My Profile</h1><p>Account and connected calendar preferences.</p></div></div><div className="card profile profile-redesign"><div className="profile-photo-area"><div className="profile-photo-wrap"><Avatar id={profile?.userId} size={144} /><button type="button" className="profile-photo-edit" title="Change profile photo" aria-label="Change profile photo" disabled={profileBusy} onClick={() => photoInput.current?.click()}><Edit3 size={18} /></button>{photoBusy && <div className="profile-photo-loader" role="status" aria-label="Uploading profile photo"><span className="spinner" /></div>}</div><input ref={photoInput} type="file" hidden accept="image/jpeg,image/png,image/webp" disabled={profileBusy} onChange={e => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) updateProfile(file);
        }} /></div><div className="profile-fields"><div className="profile-field"><UserRound size={21} /><div className="profile-field-content"><span className="muted">Name</span>{editingName ? <div className="profile-name-edit"><input autoFocus aria-label="Display name" value={displayName} disabled={profileBusy} onChange={e => setDisplayName(e.target.value)} onKeyDown={e => {
                if (e.key === 'Enter') updateProfile();
                if (e.key === 'Escape' && !profileBusy) {
                  setEditingName(false);
                  setDisplayName(profile?.displayName || '');
                }
              }} /><button className="profile-icon save-name" aria-label="Save name" title="Save name" disabled={profileBusy} onClick={() => updateProfile()}>{profileBusy ? <span className="spinner" /> : <Check size={21} />}</button><button className="profile-icon cancel-name" aria-label="Cancel editing" title="Cancel editing" disabled={profileBusy} onClick={() => {
                setDisplayName(profile?.displayName || '');
                setEditingName(false);
              }}><X size={21} /></button></div> : <div className="profile-name-edit"><h2>{profile?.displayName || 'Member'}</h2><button className="profile-icon" aria-label="Edit name" title="Edit name" disabled={profileBusy} onClick={() => {
                setDisplayName(profile?.displayName || '');
                setEditingName(true);
              }}><Edit3 size={19} /></button></div>}</div></div><div className="profile-field"><UserRound size={21} /><div className="profile-field-content"><span className="muted">Phone number</span><p>{profile?.phoneNumber}</p></div></div><div className="profile-field"><Mail size={21} /><div className="profile-field-content"><span className="muted">Email</span><p>{profile?.email || 'Not added'}</p></div></div></div></div><div className="card"><h3>Preferences</h3><div className="settings-row"><span><Bell size={18} />Notifications</span><input type="checkbox" defaultChecked /></div><div className="settings-row"><span><CalendarDays size={18} />Google Calendar & Outlook</span><button className="ghost" onClick={() => notify('Calendar connections are not available yet.')}>Manage connections</button></div></div></>;
}
