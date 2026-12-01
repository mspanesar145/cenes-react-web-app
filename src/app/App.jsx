import ImageUploadDebugPanel from '../components/common/ImageUploadDebugPanel';
import ConnectionPage from '../features/invitations/pages/ConnectionPage';
import React from 'react';
import PublicInvitationPage from '../features/invitations/pages/PublicInvitationPage';
import { AppContext } from './AppContext';
import { useAppController } from './useAppController';
import LoginPage from '../features/auth/pages/LoginPage';
import SessionRestorePage from '../features/auth/pages/SessionRestorePage';
import WorkspaceLayout from '../components/layout/WorkspaceLayout';
export default function App() {
  const state = useAppController();
  const token = new URLSearchParams(location.search).get('invite');
  return <AppContext.Provider value={state}>{new URLSearchParams(location.search).get('connection') ? <ConnectionPage token={new URLSearchParams(location.search).get('connection')}/> : token ? <PublicInvitationPage token={token}/> : state.restoring || state.restoreError ? <SessionRestorePage /> : !state.profile || !state.profile.profileCompleted ? <LoginPage /> : <WorkspaceLayout />}<ImageUploadDebugPanel /></AppContext.Provider>;
}
