import React from 'react';
import { logout } from '../../../services/api';
import { useAppState } from '../../../app/AppContext';
export default function SessionRestorePage() {
  const {
    restoring,
    restoreError,
    setRestoreAttempt,
    setRestoreError
  } = useAppState();
  return <div className="card auth-original"><img width="90" src="/cenes-logo.png" alt="Cenes" />{restoring ? <div className="auth-progress" role="status"><span className="auth-spinner" /> Restoring your session…</div> : <><p role="alert">{restoreError}</p><button className="primary wide" onClick={() => setRestoreAttempt(x => x + 1)}>Retry</button><button className="ghost wide" onClick={() => {
        logout();
        setRestoreError('');
      }}>Back to login</button></>}</div>;
}
