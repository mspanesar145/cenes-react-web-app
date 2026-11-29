import React from 'react';
import { api } from '../../../services/api';
import { getCountries } from 'libphonenumber-js';
import { getCountryCallingCode } from 'libphonenumber-js';
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import AlertDialog from '../../../components/common/AlertDialog';
import { useAppState } from '../../../app/AppContext';
export default function LoginPage() {
  const {
    profile,
    authMode,
    displayName,
    setDisplayName,
    authBusy,
    notify,
    setAuthBusy,
    load,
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
    setAuthMode
  } = useAppState();
  return <div className="card auth-original">
    <div className="auth-logo-container">
        <img
            src="/cenes-logo.png"
            alt="Cenes"
            className="auth-logo"
        />
    </div>
    <h1>{profile ? 'Complete your profile' : authMode}</h1>{profile ? <><label>Display name<input value={displayName} onChange={e => setDisplayName(e.target.value)} /></label><button className="primary wide" disabled={authBusy} onClick={async () => {
    if (!displayName.trim()) return notify('Enter your name.');
    setAuthBusy(true);
    try {
      const p = await api.update(displayName);
      await load(p);
      setProfile(p);
    } catch (e) {
      notify(friendly(e, 'Unable to update profile.'));
    } finally {
      setAuthBusy(false);
    }
  }}>{authBusy ? <span className="auth-progress" role="status"><span className="auth-spinner" /> Saving profile…</span> : "Continue"}</button></> : <><label>Country / region<select disabled={sent || authBusy} value={country} onChange={e => {
    countryTouched.current = true;
    setCountry(e.target.value);
  }}>{getCountries().map(c => <option key={c} value={c}>{new Intl.DisplayNames(['en'], {
    type: 'region'
  }).of(c)} (+{getCountryCallingCode(c)})</option>)}</select></label><label>Phone number<input type="tel" disabled={sent || authBusy} value={phone} onChange={e => setPhone(e.target.value)} /></label>{sent && <><p className="otp-notice" role="status">{otpNotice}</p><label>Verification code<input autoFocus disabled={authBusy} autoComplete="one-time-code" inputMode="numeric" value={otp} onChange={e => setOtp(e.target.value.replace(/[^0-9]/g, ''))} /></label></>}<button className="primary wide" disabled={authBusy} onClick={authenticate}>{authBusy ? <span className="auth-progress" role="status"><span className="auth-spinner" />{sent ? 'Signing in…' : 'Sending code…'}</span> : sent ? 'Verify code' : 'Send verification code'}</button>{sent && <><button className="ghost wide" disabled={authBusy} onClick={() => {
    setSent(false);
    setOtp('');
    setOtpNotice('');
  }}>Change number</button><button className="ghost wide" disabled={cooldown > 0 || authBusy} onClick={async () => {
    setAuthBusy(true);
    try {
      await api.otp(parsePhoneNumberFromString(phone, country).number);
      setCooldown(60);
      setOtpNotice('A new verification code has been sent.');
    } catch (e) {
      notify(friendly(e, 'Unable to resend code.'));
    } finally {
      setAuthBusy(false);
    }
  }}>{cooldown ? `Resend in ${cooldown}s` : 'Resend code'}</button></>}<button className="linkbtn" disabled={authBusy} onClick={() => {
    setAuthMode(authMode === 'Login' ? 'Sign up' : 'Login');
    setSent(false);
    setOtp('');
  }}>{authMode === 'Login' ? 'Create account' : 'Back to login'}</button></>}{<AlertDialog />}</div>;
}
