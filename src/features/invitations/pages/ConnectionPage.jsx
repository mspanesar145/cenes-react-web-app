import React,{useState} from 'react';
import {api} from '../../../services/api';
import {useAppState} from '../../../app/AppContext';
import LoginPage from '../../auth/pages/LoginPage';
export default function ConnectionPage({token}){const {profile,restoring}=useAppState();const [busy,setBusy]=useState(false),[error,setError]=useState('');return <main className="card" style={{maxWidth:500,margin:'32px auto',padding:24}}><h2>Cenes connection invitation</h2><p>Accept only if you know the person who sent this link. Accepting restores your mutual connection.</p>{restoring?<p>Restoring session…</p>:!profile?.profileCompleted?<LoginPage/>:<button disabled={busy} className="primary" onClick={async()=>{setBusy(true);try{await api.acceptConnection(token);location.replace('/');}catch(e){setError(e.message)}finally{setBusy(false)}}}>Accept connection</button>}{error&&<p role="alert">{error}</p>}<p><a href="/">Cancel</a></p></main>}
