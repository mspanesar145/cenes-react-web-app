import LocationPicker from '../components/LocationPicker';
import Avatar from "../../../components/common/Avatar";
import {name} from "../../../utils/shared";
import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { ImagePlus } from 'lucide-react';
import { Upload } from 'lucide-react';
import { Lock } from 'lucide-react';
import { Users } from 'lucide-react';
import { Eye, X, Check } from 'lucide-react';
import { Heart } from 'lucide-react';
import { fmtDate } from '../../../utils/shared';
import { fmtTime } from '../../../utils/shared';
import AvailabilityCalendar from '../../availability/components/AvailabilityCalendar';
import MemberAvailability from '../../availability/components/MemberAvailability';
import { useAppState } from '../../../app/AppContext';
export default function EventFormPage() {
  const {
    draft, formOrigin, zone,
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
    calDate, instant, notify
  } = useAppState();
  const [preview,setPreview]=React.useState(false);
  const dialog=React.useRef(null);
  React.useEffect(()=>{const el=dialog.current;if(preview&&!el?.open)el?.showModal();return()=>{if(el?.open)el.close()}},[preview]);
  const beginPreview=()=>{
    if(!form.title.trim())return notify('Please enter an event title.');
    try{const a=Date.parse(instant(form.date,form.start,zone)),b=Date.parse(instant(form.endDate||form.date,form.end,zone));if(b<=a||(!draft&&a<=Date.now()))return notify('Choose valid event dates and times.');setPreview(true)}catch{notify('Choose valid event dates and times.')}
  };
  return <><div className="page-title"><div><h1>{draft ? 'Edit' : form.type === 'ME_TIME' ? 'Create Me Time' : 'Create an Event'}</h1><p>{form.type === 'ME_TIME' ? 'Schedule personal activities and protect your availability.' : 'Choose a date based on your members’ availability.'}</p></div><button className="ghost" onClick={() => go(formOrigin || (form.type === 'ME_TIME' ? 'metime' : 'events'))}><ArrowLeft size={16} />Back</button></div><div className="create-grid"><div className="card form-card"><h3>{form.type === 'ME_TIME' ? 'Personal activity' : 'Event details'}</h3><label className="cover-upload">{form.image ? <img src={form.image} alt="Event cover preview" /> : <div className="form-default-cover"><img src="/default-invitation.jpg" alt="Default invitation cover"/><span>Default cover · Choose your own image</span></div>}<input type="file" accept="image/*" onChange={upload} /><span className="upload-label"><Upload size={15} /> {form.image ? 'Change image' : 'Choose image'}</span></label>{form.image && <button className="linkbtn" onClick={() => {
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
          }))} /></label>{form.type !== 'ME_TIME' && <LocationPicker value={form.location} type={form.locationType} onChange={(location,locationType,googlePlaceId)=>setForm(f=>({...f,location,locationType,googlePlaceId}))}/>}{form.type === 'ME_TIME' && <><div className="two-fields"><label>Date<input type="date" value={form.date} onChange={e => {
                if (e.target.value) {
                  setForm(f => ({
                    ...f,
                    date: e.target.value, endDate: f.endDate===f.date || !f.endDate || f.endDate<e.target.value ? e.target.value : f.endDate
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
              }} /></label></div><label>End date<input type="date" min={form.date} value={form.endDate||form.date} onChange={e=>setForm(f=>({...f,endDate:e.target.value||f.date}))}/></label></>}{form.type === 'ME_TIME' ? <p className="muted"><Lock size={15} /> Private — others only see you as busy.</p> : <><h4>Invite members</h4><button className="ghost wide" onClick={() => {
            setFriendQuery('');
            setFriendModal(true);
          }}><Users size={17} />{form.members.filter(id => id !== profile.userId).length} friends selected</button><div className="selected-members">{form.members.filter(id=>id!==profile.userId).map(id=><div key={id}><Avatar id={id} size={40}/><small>{name(id)}</small><button className="iconbtn" aria-label={'Remove '+name(id)} disabled={!!draft&&!events.find(e=>e.id===draft)?.membersLoaded} onClick={()=>setForm(f=>({...f,members:f.members.filter(x=>x!==id)}))}><X size={14}/></button></div>)}</div></>}</div><div>{form.type === 'ME_TIME' ? <div className="card"><h3>Me Time preview</h3><div className="metime-preview"><Heart size={45} /><h2>{form.title || 'Your personal time'}</h2><p>{fmtDate(form.date)} · {fmtTime(form.start)}–{form.endDate&&form.endDate!==form.date?fmtDate(form.endDate)+' · ':''}{fmtTime(form.end)}</p><p className="muted">{zone}</p><span className="tag">Private</span></div><p className="muted">Private activities block your availability without revealing the title to other users.</p></div> : <><div className="card"><div className="section-head"><h3>Check availability</h3><span className="tag">Live availability</span></div><div className="two-fields"><label>From<input type="time" value={start} onChange={e => {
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
                }} /></label></div>{calError && <p role="alert">{calError}</p>}<div className="prediction-wrap" aria-busy={calBusy}>{<AvailabilityCalendar />}{calBusy && <div className="prediction-loader" role="status"><span className="spinner" />Loading monthly availability…</div>}</div><div className="two-fields"><label>Start date<input type="date" min={draft?undefined:new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)} value={form.date} onChange={e=>{const d=e.target.value;if(!d)return;setForm(f=>({...f,date:d,endDate:!f.endDate||f.endDate===f.date||f.endDate<d?d:f.endDate}));setCalDate(d);setMonth(new Date(d+'T12:00:00'))}}/></label><label>End date<input type="date" min={form.date} value={form.endDate||form.date} onChange={e=>setForm(f=>({...f,endDate:e.target.value||f.date}))}/></label></div><p className="muted">Time zone: {zone}</p></div>{<MemberAvailability />}</>}</div><div className="event-form-submit"><button type="button" className="primary wide" onClick={form.type==='ME_TIME'?save:beginPreview} disabled={saving}>{form.type==='ME_TIME'?<Check size={17}/>:<Eye size={17}/>} {saving?'Saving…':form.type==='ME_TIME'?'Save Me Time':'Preview Invitation'}</button></div></div>{preview&&<dialog className="invitation-preview-dialog" ref={dialog} onCancel={e=>{e.preventDefault();if(!saving)setPreview(false)}}><header><h2>Invitation preview</h2><button className="iconbtn" disabled={saving} aria-label="Close invitation preview" onClick={()=>setPreview(false)}><X/></button></header><img className="invitation-preview-cover" src={form.image||'/default-invitation.jpg'} alt="Invitation cover"/><section><h2>{form.title}</h2><p>{fmtDate(form.date)} · {fmtTime(form.start)} – {form.endDate&&form.endDate!==form.date?fmtDate(form.endDate):''} {fmtTime(form.end)} ({zone})</p><p>{form.location||'Location not selected'}</p><p className="ai-answer">{form.description}</p><details><summary>Guests ({form.members.filter(id=>id!==profile.userId).length})</summary><ul>{form.members.filter(id=>id!==profile.userId).map(id=><li key={id}>{name(id)}</li>)}</ul></details><small>Review the invitation before saving.</small><div className="preview-actions"><button className="ghost" disabled={saving} onClick={()=>setPreview(false)}>Back to edit</button><button className="primary" disabled={saving} onClick={async()=>{setPreview(false);await save()}}><Check size={17}/>{draft?'Save changes':'Create event'}</button></div></section></dialog>}</>;
}
