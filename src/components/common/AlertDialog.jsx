import React from 'react';
import { useAppState } from '../../app/AppContext';
export default function AlertDialog() {
  const {
    toast,
    setToast
  } = useAppState();
  return toast && <div className="modal-shade"><div className="card cenes-modal" role="alertdialog" aria-modal="true" aria-label="Cenes message"><h3>Cenes</h3><p>{toast}</p><button autoFocus className="primary wide" onClick={() => setToast('')}>OK</button></div></div>;
}
