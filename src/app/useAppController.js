import {draftForm} from '../features/ai/aiLogic';
import {invitationStatus} from '../features/events/components/InvitationActions';
import { Sparkles, MessageCircle } from "lucide-react";
import {imageDebug,fileInfo,errorInfo,clearImageDebug} from '../utils/imageUploadDebugger';
import { compressEventImage } from '../utils/compressEventImage';
import { useState } from 'react';
import { getCountries } from 'libphonenumber-js';
import { hasSession } from '../services/api';
import React from 'react';
import { stored } from '../utils/shared';
import { initialEvents } from '../utils/shared';
import { today } from '../utils/shared';
import { iso } from '../utils/shared';
import { useEffect } from 'react';
import { api } from '../services/api';
import { eventImage } from '../services/api';
import { repeatLabel } from '../utils/shared';
import { profileImage } from '../services/api';
import { people } from '../utils/shared';
import { logout } from '../services/api';
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import { repeatRules } from '../utils/shared';
import { uploadEventImage } from '../services/api';
import { LayoutDashboard } from 'lucide-react';
import { Users } from 'lucide-react';
import { BarChart3 } from 'lucide-react';
import { Settings } from 'lucide-react';
import { CalendarDays } from 'lucide-react';
import { CalendarPlus } from 'lucide-react';
import { CalendarCheck } from 'lucide-react';
import { Heart } from 'lucide-react';
import { UserRound } from 'lucide-react';
import { setPeople } from '../utils/shared';
export function useAppController() {
  const [friendModal, setFriendModal] = useState(false),
    [friendQuery, setFriendQuery] = useState(''),
    [profileBusy, setProfileBusy] = useState(false),
    [editingName, setEditingName] = useState(false),
    [photoBusy, setPhotoBusy] = useState(false),
    [profile, setProfile] = useState(null),
    [phone, setPhone] = useState(''),
    [country, setCountry] = useState(() => {
      const z = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const zones = {
        'Asia/Kuala_Lumpur': 'MY',
        'Asia/Kuching': 'MY',
        'Asia/Kolkata': 'IN',
        'Asia/Calcutta': 'IN',
        'Asia/Singapore': 'SG',
        'Europe/London': 'GB',
        'America/New_York': 'US',
        'America/Los_Angeles': 'US'
      };
      const r = zones[z] || navigator.language.split('-')[1];
      return getCountries().includes(r) ? r : 'US';
    }),
    [otp, setOtp] = useState(''),
    [sent, setSent] = useState(false),
    [authMode, setAuthMode] = useState('Login'),
    [authBusy, setAuthBusy] = useState(false),
    [restoring, setRestoring] = useState(hasSession),
    [restoreError, setRestoreError] = useState(''),
    [restoreAttempt, setRestoreAttempt] = useState(0),
    [otpNotice, setOtpNotice] = useState(''),
    [cooldown, setCooldown] = useState(0),
    [displayName, setDisplayName] = useState(''),
    [saving, setSaving] = useState(false),
    [predictions, setPredictions] = useState({}),
    [calBusy, setCalBusy] = useState(false),
    [calError, setCalError] = useState(''),
    [imageFile, setImageFile] = useState(null),
    [zone, setZone] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone);
  const profileLock = React.useRef(false);
  const photoInput = React.useRef(null);
  const countryTouched = React.useRef(false);
  const saveLock = React.useRef(false);
  const imageUrls = React.useRef([]);
  const imageJobs = React.useRef(new Map());
  const [imageStatus, setImageStatus] = useState({});
  const sessionOwner = React.useRef(null);
  sessionOwner.current = profile?.userId;
  const clearImageJobs = () => { clearImageDebug(); imageJobs.current.clear(); setImageStatus({}); sessionOwner.current = null; };
  const runImageJob = async (id, job) => {
    if (job.running || imageJobs.current.get(id) !== job) return;
    job.running = true;
    const active = () => imageJobs.current.get(id) === job && sessionOwner.current === job.owner;
    const status = value => { if (active()) setImageStatus(v => ({...v, [id]: value})); };
    status('uploading');
    imageDebug('Event image job started',fileInfo(job.file));
    try {
      const file = await compressEventImage(job.file);
      if (!active()) return;
      if (!job.uploaded) {
        for (let attempt = 0; ; attempt++) {
          if (!active()) return;
          try { imageDebug('Event upload attempt',String(attempt+1)); await uploadEventImage(id, file); imageDebug('Event upload accepted'); break; }
          catch (err) {
            if (attempt >= 2 || !(err instanceof TypeError || [408, 429, 500, 502, 503, 504].includes(err.status))) throw err;
            await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
          }
        }
        job.uploaded = true;
      }
      if (!active()) return;
      imageDebug('Event preview retrieval started');
      const blob = await eventImage(id);
      imageDebug('Event preview received',fileInfo(blob));
      if (!active()) return;
      const image = URL.createObjectURL(blob);
      imageUrls.current.push(image);
      setEvents(v => v.map(e => e.id === id ? {...e, image} : e));
      status(null);
      imageJobs.current.delete(id);
    } catch (err) { imageDebug('Event image job failed',errorInfo(err)); status('failed'); if (active()) notify('Event saved, but photo failed: ' + (err.message || 'Please retry.')); }
    finally { job.running = false; }
  };
  const retryImage = id => { const job = imageJobs.current.get(id); if (job) void runImageJob(id, job); };
  const [calendarView, setCalendarView] = useState('Month');
  const [calendarSources, setCalendarSources] = useState(() => stored('cenes-calendar-sources-v2', {
    google: {
      connected: false,
      import: true,
      export: false,
      selected: ['Personal']
    },
    outlook: {
      connected: false,
      import: true,
      export: false,
      selected: ['Calendar']
    }
  }));
  const [showMeTime, setShowMeTime] = useState(true);
  const [events, setEvents] = useState(() => initialEvents);
  const [role, setRole] = useState(() => 'USER');
  const [screen, setScreen] = useState('dashboard');
  const [selected, setSelected] = useState('ev1');
  const [filter, setFilter] = useState('Accepted');
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [calDate, setCalDate] = useState(iso(today));
  const [start, setStart] = useState('13:00');
  const [end, setEnd] = useState('14:00');
  const [memberIds, setMemberIds] = useState([]);
  const [search, setSearch] = useState('');
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState('');
  const [invite, setInvite] = useState(null);
  const [draft, setDraft] = useState(null);
  const [formOrigin,setFormOrigin] = useState(null);
  const [detailOrigin,setDetailOrigin] = useState(null);
  const [chatEvent, setChatEvent] = useState(null);
  const [detailTab, setDetailTab] = useState('about');
  const [memberFilter, setMemberFilter] = useState('All');
  const [form, setForm] = useState({
    title: '',
    description: '',
    date: iso(new Date()),
    start: '13:00',
    end: '14:00',
    location: '',
    image: '',
    type: 'EVENT',
    visibility: 'MEMBERS',
    repeat: 'Never',
    members: []
  });
  useEffect(() => localStorage.setItem('cenes-calendar-sources-v2', JSON.stringify(calendarSources)), [calendarSources]);
  useEffect(() => localStorage.setItem('cenes-role-v1', JSON.stringify(role)), [role]);
  const notify = s => setToast(s);
  const go = s => {
    setEditingName(false);
    setScreen(s);
    setMobileNav(false);
    setSearch('');
  };
  const openEvent = (e,origin=null) => {
    setDetailOrigin(origin);
    setSelected(e.id);
    setDetailTab('about');
    go('detail');
  };
  const event = events.find(e => e.id === selected);
  const visibleEvents = events.filter(e => e.type !== 'ME_TIME' && e.title.toLowerCase().includes(search.toLowerCase()));
  const isPast = e => new Date(e.endTime).getTime() < Date.now();
  const accepted = e => e.owner === profile?.userId || invitationStatus(e,profile?.userId)==='ACCEPTED';
  const pending = e => e.owner!==profile?.userId && ['PENDING','TENTATIVE'].includes(invitationStatus(e,profile?.userId));
  const declined = e => e.owner!==profile?.userId && invitationStatus(e,profile?.userId)==='DECLINED';
  const timelineEvents = events.filter(e=>e.status!=='CANCELLED' && accepted(e));
  const countable=events.filter(e=>e.type!=='ME_TIME'&&e.status!=='CANCELLED'&&!isPast(e));
  const invitationCounts={Accepted:countable.filter(accepted).length,Pending:countable.filter(pending).length,Declined:countable.filter(declined).length};
  const viewEvents = visibleEvents.filter(e => filter === 'Cancelled' ? e.status === 'CANCELLED' : e.status !== 'CANCELLED' && (filter === 'All' || filter === 'Accepted' && !isPast(e) && accepted(e) || filter === 'Pending' && !isPast(e) && pending(e) || filter === 'Declined' && !isPast(e) && declined(e) || filter === 'Upcoming' && !isPast(e) && !declined(e) || filter === 'Past' && isPast(e) || filter === 'Mine' && e.owner === profile?.userId || filter === 'Invited' && e.owner !== profile?.userId)).sort((a,b)=>filter==='Past'?Date.parse(b.startTime)-Date.parse(a.startTime):Date.parse(a.startTime)-Date.parse(b.startTime));
  const rsvpLocks = React.useRef(new Set());
  const [rsvpBusy, setRsvpBusy] = useState({});
  const respondToEvent = async (e, status) => {
    const uid = profile?.userId;
    if (!uid || e.owner === uid || rsvpLocks.current.has(e.id)) return;
    rsvpLocks.current.add(e.id);
    setRsvpBusy(v => ({...v, [e.id]: true}));
    try {
      const row = await api.rsvp(e.id, status);
      if (sessionOwner.current !== uid) return;
      setEvents(v => v.map(x => x.id === e.id ? {...x, myInvitationStatus:status, memberRows: (x.memberRows || []).map(m => m.userId === uid ? {...m, ...row, status, invitationStatus: status} : m)} : x));
      notify(status === 'ACCEPTED' ? 'Invitation accepted.' : 'Invitation declined.');
    } catch (err) {
      if (sessionOwner.current === uid) notify(friendly(err, 'Unable to respond to invitation. Please try again.'));
    } finally {
      rsvpLocks.current.delete(e.id);
      setRsvpBusy(v => ({...v, [e.id]: false}));
    }
  };
  const friendly = (e, fallback) => {
    if (e?.status === 401) return 'Your session has expired. Please sign in again.';
    if (e?.status === 429) return 'Too many attempts. Please try again later.';
    if (e instanceof TypeError) return 'Connection unavailable. Check your internet and try again.';
    return fallback;
  };
  const parts = (v, z) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
      timeZone: z,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    }).formatToParts(new Date(v)).map(x => [x.type, x.value]));
    return [p.year + '-' + p.month + '-' + p.day, p.hour + ':' + p.minute];
  };
  const instant = (d, t, z) => {
    const target = Date.parse(d + 'T' + t + ':00Z');
    let v = target;
    for (let i = 0; i < 4; i++) {
      const [a, b] = parts(v, z);
      const diff = target - Date.parse(a + 'T' + b + ':00Z');
      if (!diff) return new Date(v).toISOString();
      v += diff;
    }
    throw Error('Invalid local time');
  };
  const mapEvent = async e => {
    const z = e.timezone || zone;
    const [date, start] = parts(e.startTime, z),
      [endDate, end] = parts(e.endTime, z);
    let members = [], membersLoaded=false,
      image = '';
    try {
      members = await api.members(e.id); membersLoaded=true;
    } catch {
      notify('Unable to load event members.');
    }
    if (e.imageUrl) try {
      image = URL.createObjectURL(await eventImage(e.id));
      imageUrls.current.push(image);
    } catch {
      notify('Unable to load an event image.');
    }
    return {
      ...e,
      date,
      start,
      end,
      endDate,
      owner: e.ownerId,
      members: members.map(m => m.userId),
      memberRows: members, membersLoaded,
      image,
      type: e.eventType === 'ME_TIME' ? 'ME_TIME' : 'EVENT',
      visibility: e.visibility,
      repeat: repeatLabel(e.recurrenceRule)
    };
  };
  const openEventById = async (id,origin=null) => {
    const uid=profile?.userId;
    if(!uid || !id) return;
    const mapped=await mapEvent(await api.event(id));
    if(sessionOwner.current!==uid)return;
    setEvents(old=>[mapped,...old.filter(e=>e.id!==mapped.id)]);
    openEvent(mapped,origin);
  };
  const [refreshingEvents,setRefreshingEvents]=useState(false);
  const refreshLock=React.useRef(false);
  const refreshEvents=async()=>{
    if(refreshLock.current||saveLock.current||!profile?.userId)return;
    const uid=profile.userId;refreshLock.current=true;setRefreshingEvents(true);
    try{const r=await api.events();const mapped=await Promise.all(r.content.map(mapEvent));if(sessionOwner.current===uid)setEvents(old=>mapped.map(e=>imageJobs.current.has(e.id)?{...e,image:old.find(x=>x.id===e.id)?.image||e.image}:e));}
    catch(e){if(sessionOwner.current===uid)notify(friendly(e,'Unable to refresh events.'));}
    finally{refreshLock.current=false;setRefreshingEvents(false);}
  };
  const load = async p => {
    const f = await api.friends();
    setPeople([p, ...f.filter(x => x.userId !== p.userId)].map(x => ({
      id: x.userId,
      name: x.displayName || 'Member',
      initials: (x.displayName || 'Member').split(' ').map(n => n[0]).slice(0, 2).join('')
    })));
    if (p.profileImageUrl) try {
      const url = URL.createObjectURL(await profileImage(p.userId));
      imageUrls.current.push(url);
      people[0].photo = url;
    } catch {}
    const r = await api.events();
    const mapped = await Promise.all(r.content.map(mapEvent));
    setEvents(mapped);
    const link = new URLSearchParams(location.search).get('event');
    if (link) {
      const found = mapped.find(e => e.id === link);
      if (found) openEvent(found);else try {const e=await mapEvent(await api.event(link));setEvents(old=>[e,...old.filter(x=>x.id!==e.id)]);openEvent(e);} catch {notify('This event is unavailable or you do not have access.');}
      history.replaceState(null, '', location.pathname);
    }
  };
  useEffect(() => {
    if (!hasSession()) {
      setRestoring(false);
      return;
    }
    let active = true;
    setRestoring(true);
    setRestoreError('');
    (async () => {
      try {
        const p = await api.profile();
        if (p.profileCompleted) await load(p);
        if (active) {
          setProfile(p);
          setDisplayName(p.displayName || '');
        }
      } catch (e) {
        if (active) {
          if (!hasSession() || [401, 403].includes(e.status)) {
            logout();
            setProfile(null);
          } else setRestoreError('Unable to restore your session. Please try again.');
        }
      } finally {
        if (active) setRestoring(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [restoreAttempt]);
  const authenticate = async () => {
    if (authBusy) return;
    setAuthBusy(true);
    try {
      const n = parsePhoneNumberFromString(phone, country);
      if (!n?.isValid()) return notify('Please enter a valid phone number.');
      if (!sent) {
        await api.otp(n.number);
        setSent(true);
        setCooldown(60);
        setOtpNotice('Verification code sent to ' + n.number + '.');
      } else {
        if (!otp.trim()) return notify('Enter your verification code.');
        try {
          await api.verify(n.number, otp);
        } catch (e) {
          return notify(e.status === 429 ? 'Too many attempts. Try again later.' : /expir/i.test(e.message) ? 'Your verification code has expired. Request a new code.' : e.status === 400 || e.status === 401 ? 'Incorrect verification code. Please try again.' : friendly(e, 'Unable to verify your code. Try again.'));
        }
        let p;
        for (let i = 0; i < 6; i++) {
          try {
            p = await api.profile();
            break;
          } catch (e) {
            if (e.status !== 409 || i === 5) throw e;
            await new Promise(r => setTimeout(r, 1000));
          }
        }
        if (p.profileCompleted) await load(p);
        setProfile(p);
        setDisplayName(p.displayName || '');
      }
    } catch (e) {
      notify(friendly(e, 'Unable to complete sign in. Please try again.'));
    } finally {
      setAuthBusy(false);
    }
  };
  useEffect(() => {
    if (!cooldown) return;
    const t = setTimeout(() => setCooldown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);
  useEffect(() => {
    let active = true;
    const url = import.meta.env.VITE_COUNTRY_LOOKUP_URL;
    if (url) fetch(url).then(r => r.json()).then(d => {
      const c = d.country_code || d.country;
      if (active && !countryTouched.current && getCountries().includes(c)) setCountry(c);
    }).catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  const openCreate = (type = 'EVENT', existing = null) => {
    if (saveLock.current) return;
    if (existing && imageJobs.current.get(existing.id)?.running) return notify('Please wait for the cover upload to finish before editing.');
    const now = new Date(Math.ceil((Date.now()+60000)/1800000)*1800000),
      later = new Date(now.getTime() + 3600000),
      time = d => d.toTimeString().slice(0, 5);
    const d = existing?.date || iso(now),
      a = existing?.start || time(now),
      b = existing?.end || time(later);
    setFormOrigin(null);
    setFriendModal(false);
    setPredictions({});
    setZone(existing?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone);
    setDraft(existing?.id || null);
    setImageFile(null);
    setCalDate(d);
    setMonth(new Date(d + 'T12:00:00'));
    setStart(a);
    setEnd(b);
    setForm(existing ? {
      ...existing,
      members: type === 'ME_TIME' ? [profile.userId] : [...new Set([profile.userId,...existing.members.filter(id=>!['DECLINED','REMOVED'].includes(existing.memberRows?.find(m=>m.userId===id)?.status))])],
      ...(type === 'ME_TIME' ? {
        visibility: 'PRIVATE',
        location: '', locationType:null, googlePlaceId:null
      } : {})
    } : {
      title: '',
      description: '',
      date: d,
      endDate: iso(later),
      start: a,
      end: b,
      location: '',
      locationType:null, googlePlaceId:null,
      image: '',
      type,
      visibility: type === 'ME_TIME' ? 'PRIVATE' : 'SHARED_WITH_MEMBERS',
      repeat: 'Never',
      members: [profile.userId]
    });
    go('create');
  };
  const openAiDraft = d => {
    if(saveLock.current)return;
    const {zone:tz,guests,form:next}=draftForm(d,profile.userId);
    const all=new Map(people.map(p=>[p.id,p]));
    for(const g of guests){const n=g.displayName||'Friend';all.set(g.userId,{...all.get(g.userId),id:g.userId,name:n,initials:n.split(/\s+/).map(x=>x[0]).slice(0,2).join('')})}
    setPeople([...all.values()]);
    setFormOrigin('ai');setFriendModal(false);setPredictions({});setZone(tz);setDraft(null);setImageFile(null);
    setCalDate(next.date);setMonth(new Date(next.date+'T12:00:00'));setStart(next.start);setEnd(next.end);setForm(next);go('create');
  };
  const ids = screen === 'create' ? [...new Set([profile?.userId, ...form.members].filter(Boolean))] : memberIds;
  const key = JSON.stringify([...new Set(ids)].sort());
  const monthKey = iso(new Date(month.getFullYear(), month.getMonth(), 1)).slice(0, 7);
  useEffect(() => {
    if (screen !== 'create' || form.type === 'ME_TIME' || !profile) return;
    let active = true;
    setPredictions({});
    setCalError('');
    if (!start || !end || end <= start || (form.endDate && form.endDate!==form.date)) {
      setCalBusy(false);
      if (end <= start || form.endDate!==form.date) setCalError('Monthly availability preview is only available for same-day events. Review the AI recommendation or edit the time.');
      return;
    }
    setCalBusy(true);
    const timer = setTimeout(() => api.monthly({
      month: monthKey,
      startTime: start,
      endTime: end,
      timezone: zone,
      memberIds: JSON.parse(key),
      excludeEventId: draft
    }).then(r => {
      if (active) setPredictions(Object.fromEntries(r.days.map(d => [d.date, d.availability])));
    }).catch(() => {
      if (active) setCalError('Unable to check availability. You can still save your event.');
    }).finally(() => {
      if (active) setCalBusy(false);
    }), 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [screen, form.type, form.date, form.endDate, profile, monthKey, start, end, zone, key, draft]);
  const availability = (date, a, b, id) => !calBusy && predictions[date]?.members?.find(m => m.userId === id)?.status;
  const save = async () => {
    if (saveLock.current) return;
    if (!form.title.trim()) return notify('Please enter an event title.');
    if (!form.start || !form.end) return notify('Choose a start and end time.');
    saveLock.current = true;
    setSaving(true);
    try {
      const old = events.find(e => e.id === draft);
      const d = form.date || old?.date || iso(new Date());
      const endDate = form.endDate || d;
      const unchanged = old && d === old.date && endDate === (old.endDate||old.date) && form.start === old.start && form.end === old.end;
      const startTime=unchanged?old.startTime:instant(d,form.start,zone);
      const endTime=unchanged?old.endTime:instant(endDate,form.end,zone);
      if(Date.parse(endTime)<=Date.parse(startTime))return notify('End date and time must be after the start.');
      if(!draft && Date.parse(startTime)<=Date.now())return notify('Choose a future start time.');
      const body = {
        title: form.title.trim(),
        description: form.description,
        ...(form.type === 'ME_TIME' ? draft ? {
          location: '', locationType:null, googlePlaceId:null
        } : {} : {
          location: form.location, locationType: form.locationType || (form.location?'CUSTOM':null), googlePlaceId: form.googlePlaceId || null
        }),
        timezone: zone,
        startTime, endTime,
        visibility: form.type === 'ME_TIME' ? 'PRIVATE' : form.visibility,
        recurrenceRule: form.type === 'ME_TIME' ? repeatRules[form.repeat] ?? (form.repeat === 'Never' ? null : form.repeat) : old?.recurrenceRule || null
      };
      const e = draft ? await api.edit(draft, body) : await api.create({
        ...body,
        eventType: form.type === 'ME_TIME' ? 'ME_TIME' : 'NORMAL',
        memberIds: form.type === 'ME_TIME' ? [] : form.members.filter(id => id !== profile.userId)
      });
      // On edit, reconcile only a freshly loaded roster. Re-running is safe after partial success.
      if(draft && form.type!=='ME_TIME' && old?.membersLoaded){
        try {
          const rows=await api.members(draft);
          const current=rows.filter(m=>m.userId!==profile.userId && m.role!=='OWNER' && !['REMOVED','DECLINED'].includes(m.status||m.invitationStatus));
          const wanted=new Set(form.members.filter(id=>id!==profile.userId));
          for(const m of current)if(!wanted.has(m.userId))await api.removeMember(draft,m.userId);
          for(const id of wanted)if(!current.some(m=>m.userId===id))await api.addMember(draft,id);
        }catch(err){notify('Event details saved, but some guest changes failed. Keep this form open and retry.');return;}
      }
      // The create/edit response is authoritative; render it without waiting for follow-up requests.
      const owner = e.ownerId || profile.userId;
      if (sessionOwner.current !== profile.userId) return;
      const [date, start] = parts(e.startTime || body.startTime, e.timezone || zone);
      const [savedEndDate, end] = parts(e.endTime || body.endTime, e.timezone || zone);
      const members = [...new Set([owner, ...(form.type === 'ME_TIME' ? [] : form.members)])];
      const updated = {...old, ...body, ...e, owner, date, start, endDate:savedEndDate, end,
        members, memberRows: old?.memberRows || [], membersLoaded:old?.membersLoaded||!draft, image: old?.image || '',
        type: form.type, repeat: form.repeat};
      setEvents(v => [updated, ...v.filter(x => x.id !== e.id)]);
      setSelected(e.id);
      setDetailTab('about');
      setDetailOrigin(formOrigin);
      go('detail');
      notify(draft ? 'Event updated successfully.' : 'Event created successfully.');
      // Refresh membership independently; do not overwrite the cover or event details.
      void api.members(e.id).then(rows => {
        if (sessionOwner.current === owner) setEvents(v => v.map(x => x.id === e.id ? {...x, members: rows.map(m => m.userId), memberRows: rows, membersLoaded:true} : x));
      }).catch(() => {});
      if (imageFile) {
        const job = {file: imageFile, owner, running: false, uploaded: false};
        imageJobs.current.set(e.id, job);
        void runImageJob(e.id, job);
      }
    } catch (e) {
      notify(friendly(e, 'Unable to save event. Your details have been retained.'));
    } finally {
      saveLock.current = false;
      setSaving(false);
    }
  };

  const upload = e => {
    let f = e.target.files?.[0];
    if (!f) return;
    imageDebug('Event file selected',fileInfo(f));
    setImageFile(f);
    let r = new FileReader();
    r.onload = () => setForm(x => ({
      ...x,
      image: r.result
    }));
    r.onerror=()=>imageDebug('Event preview FileReader failed');
    r.readAsDataURL(f);
  };
  const menu = role === 'ADMIN' ? [['dashboard', 'Admin Dashboard', LayoutDashboard], ['users', 'Users', Users], ['reports', 'Reports', BarChart3], ['settings', 'Settings', Settings]] : [['dashboard', 'Dashboard', LayoutDashboard], ['events', 'My Events', CalendarDays], ['ai', 'AI Assistant', Sparkles], ['create', 'Create Event', CalendarPlus], ['calendar', 'My Calendar', CalendarCheck], ['metime', 'Me Time', Heart], ['chats', 'Chats', MessageCircle], ['friends', 'Friends', Users], ['profile', 'Profile', UserRound]];
  const setDemoRole = v => {
    setRole(v);
    go('dashboard');
  };
  const updateProfile = async file => {
    if (profileLock.current) return;
    if (!file && !displayName.trim()) return notify('Enter your name.');
    profileLock.current = true;
    setProfileBusy(true);
    setPhotoBusy(Boolean(file));
    try {
      if (file) {
        imageDebug('Profile file selected',fileInfo(file));
        await api.picture(await compressEventImage(file));
        imageDebug('Profile upload accepted');
      } else {
        await api.update(displayName.trim());
      }
      const p = await api.profile();
      setProfile(p);
      setDisplayName(p.displayName || '');
      setEditingName(false);
      const person = people.find(x => x.id === p.userId);
      if (person) {
        person.name = p.displayName || 'Member';
        person.initials = person.name.split(' ').map(n => n[0]).slice(0, 2).join('');
      }
      if (file) {
        try {
          imageDebug('Profile preview retrieval started');
          const url = URL.createObjectURL(await profileImage(p.userId));
          imageDebug('Profile preview received');
          imageUrls.current.push(url);
          if (person) person.photo = url;
        } catch {
          imageDebug('Profile preview retrieval failed');
          notify('Photo saved, but the preview could not be refreshed.');
          return;
        }
      }
      notify(file ? 'Profile photo updated successfully.' : 'Name updated successfully.');
    } catch (e) {
      if(file) imageDebug('Profile image job failed',errorInfo(e));
      notify(file ? 'Profile photo failed: '+(e.message || 'Please retry.') : friendly(e, 'Unable to update profile. Please try again.'));
    } finally {
      profileLock.current = false;
      setProfileBusy(false);
      setPhotoBusy(false);
    }
  };
  return {
    month,
    setMonth,
    screen,
    calBusy,
    predictions,
    calDate,
    setCalDate,
    setForm,
    memberFilter,
    setMemberFilter,
    start,
    end,
    ids,
    availability,
    openEvent, openEventById, openAiDraft, formOrigin, detailOrigin,
    timelineEvents, invitationCounts, zone, refreshEvents, refreshingEvents,
    isPast,
    role,
    openCreate,
    events,
    setFilter,
    go,
    filter,
    viewEvents,
    draft,
    form,
    upload,
    setImageFile,
    setStart,
    setEnd,
    setFriendQuery,
    setFriendModal,
    profile,
    save,
    saving,
    imageStatus,
    retryImage,
    rsvpBusy,
    respondToEvent,
    clearImageJobs,
    calError,
    event,
    detailTab,
    setDetailTab,
    setEvents,
    notify,
    calendarView,
    showMeTime,
    setCalendarView,
    setShowMeTime,
    calendarSources,
    setCalendarSources,
    chatEvent,
    setChatEvent,
    profileBusy,
    photoInput,
    photoBusy,
    updateProfile,
    editingName,
    displayName,
    setDisplayName,
    setEditingName,
    toast,
    setToast,
    friendModal,
    friendQuery,
    restoring,
    restoreError,
    setRestoreAttempt,
    setRestoreError,
    authMode,
    authBusy,
    setAuthBusy,
    load,
    mapEvent,
    instant,
    setProfile,
    friendly,
    sent,
    country,
    countryTouched,
    setCountry,
    phone,
    setPhone,
    otpNotice,
    otp,
    setOtp,
    authenticate,
    setSent,
    setOtpNotice,
    cooldown,
    setCooldown,
    setAuthMode,
    mobileNav,
    menu,
    imageUrls,
    setMobileNav,
    search,
    setSearch
  };
}
