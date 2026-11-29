import React from 'react';
import { AppContext } from './AppContext';
import { useAppController } from './useAppController';
import LoginPage from '../features/auth/pages/LoginPage';
import SessionRestorePage from '../features/auth/pages/SessionRestorePage';
import WorkspaceLayout from '../components/layout/WorkspaceLayout';
export default function App() {
  const state = useAppController();
  return <AppContext.Provider value={state}>{state.restoring || state.restoreError ? <SessionRestorePage /> : !state.profile || !state.profile.profileCompleted ? <LoginPage /> : <WorkspaceLayout />}</AppContext.Provider>;
}
