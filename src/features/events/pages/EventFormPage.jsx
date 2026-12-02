import Avatar from "../../../components/common/Avatar";
import {name} from "../../../utils/shared";
import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { ImagePlus } from 'lucide-react';
import { Upload } from 'lucide-react';
import { Lock } from 'lucide-react';
import { Users } from 'lucide-react';
import { Check } from 'lucide-react';
import { Heart } from 'lucide-react';
import { fmtDate } from '../../../utils/shared';
import { fmtTime } from '../../../utils/shared';
import AvailabilityCalendar from '../../availability/components/AvailabilityCalendar';
import MemberAvailability from '../../availability/components/MemberAvailability';
import { useAppState } from '../../../app/AppContext';
export default function EventFormPage() {
  const {
    draft,
    form,
    go,
    upload,
    setImageFile,
    setForm,
    events,
    setCalDate,
    setMonth,
    setStart,
    setEnd,
    setFriendQuery,
    setFriendModal,
    profile,
    save,
    saving,
    start,
    end,
    calError,
    calBusy,
    calDate
  } = useAppState();
  return <><div className="page-title"><div><h1>{draft ? 'Edit' : form.type === 'ME_TIME' ? 'Create Me Time' : 'Create an Event'}</h1><p>{form.type === 'ME_TIME' ? 'Schedule personal activities and protect your availability.' : 'Choose a date based on your members’ availability.'}</p></div><button className="ghost" onClick={() => go(form.type === 'ME_TIME' ? 'metime' : 'events')}><ArrowLeft size={16} />Back</button></div><div className="create-grid"><div className="card form-card"><h3>{form.type === 'ME_TIME' ? 'Personal activity' : 'Event details'}</h3><label className="cover-upload">{form.image ? <img src={form.image} alt="Event cover preview" /> : <div><ImagePlus size={36} /><b>Upload cover image</b><small>PNG/JPG/WebP · Automatically compressed</small></div>}<input type="file" accept="image/*" onChange={upload} /><span className="upload-label"><Upload size={15} /> {form.image ? 'Change image' : 'Choose image'}</span></label>{form.image && <button className="linkbtn" onClick={() => {
          setImageFile(null);
          setForm(f => ({
            ...f,
            image: events.find(e => e.id === draft)?.image || ''
          }));
        }}>Discard selected image</button>}<label>Title *<input value={form.title} placeholder={form.type === 'ME_TIME' ? 'Morning Yoga' : 'Team Outing & Pizza Party'} onChange={e => setForm(f => ({
            ...f,
            title: e.target.value
          }))} /></label><label>Description<textarea rows={3} value={form.description} placeholder="Add some details..." onChange={e => setForm(f => ({
            ...f,
            description: e.target.value
          }))} /></label>{form.type !== 'ME_TIME' && <label>Location<input value={form.location} placeholder="Place or online" onChange={e => setForm(f => ({
            ...f,
            location: e.target.value
          }))} /></label>}{form.type === 'ME_TIME' && <><div className="two-fields"><label>Date<input type="date" value={form.date} onChange={e => {
                if (e.target.value) {
                  setForm(f => ({
                    ...f,
                    date: e.target.value
                  }));
                  setCalDate(e.target.value);
                  setMonth(new Date(e.target.value + 'T12:00:00'));
                }
              }} /></label><label>Repeat<select value={form.repeat} onChange={e => setForm(f => ({
                ...f,
                repeat: e.target.value
              }))}>{[...new Set(['Never', 'Daily', 'Weekly', 'Monthly', 'Yearly', form.repeat])].map(v => <option key={v}>{v}</option>)}</select></label></div><div className="two-fields"><label>Start time<input type="time" value={form.start} onChange={e => {
                setForm(f => ({
                  ...f,
                  start: e.target.value
                }));
                setStart(e.target.value);
              }} /></label><label>End time<input type="time" value={form.end} onChange={e => {
                setForm(f => ({
                  ...f,
                  end: e.target.value
                }));
                setEnd(e.target.value);
              }} /></label></div></>}{form.type === 'ME_TIME' ? <p className="muted"><Lock size={15} /> Private — others only see you as busy.</p> : <><h4>Invite members</h4><button className="ghost wide" onClick={() => {
            setFriendQuery('');
            setFriendModal(true);
          }}><Users size={17} />{form.members.filter(id => id !== profile.userId).length} friends selected</button><div className="selected-members">{form.members.map(id=><div key={id}><Avatar id={id} size={40}/><small>{name(id)}</small></div>)}</div></>}</div><div>{form.type === 'ME_TIME' ? <div className="card"><h3>Me Time preview</h3><div className="metime-preview"><Heart size={45} /><h2>{form.title || 'Your personal time'}</h2><p>{fmtDate(form.date)} · {fmtTime(form.start)}–{fmtTime(form.end)}</p><span className="tag">Private</span></div><p className="muted">Private activities block your availability without revealing the title to other users.</p></div> : <><div className="card"><div className="section-head"><h3>Check availability</h3><span className="tag">Live availability</span></div><div className="two-fields"><label>From<input type="time" value={start} onChange={e => {
                  setStart(e.target.value);
                  setForm(f => ({
                    ...f,
                    start: e.target.value
                  }));
                }} /></label><label>To<input type="time" value={end} onChange={e => {
                  setEnd(e.target.value);
                  setForm(f => ({
                    ...f,
                    end: e.target.value
                  }));
                }} /></label></div>{calError && <p role="alert">{calError}</p>}<div className="prediction-wrap" aria-busy={calBusy}>{<AvailabilityCalendar />}{calBusy && <div className="prediction-loader" role="status"><span className="spinner" />Loading monthly availability…</div>}</div><p className="muted">Selected date: {fmtDate(calDate)}</p></div>{<MemberAvailability />}</>}</div><div className="event-form-submit"><button type="button" className="primary wide" onClick={save} disabled={saving}><Check size={17} />{saving ? 'Saving…' : draft ? 'Save Changes' : form.type === 'ME_TIME' ? 'Save Me Time' : 'Create Event'}</button></div></div></>;
}
