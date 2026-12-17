import React, { useEffect, useRef, useState } from 'react';
import { type ConfirmationResult, type RecaptchaVerifier } from 'firebase/auth';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  formatPhoneAuthError,
  isValidIndianMobile,
  normalizeIndianMobile,
  sendIndianPhoneOtp,
  verifyIndianPhoneOtp,
} from '../firebase';

const OTP_RESEND_SECONDS = 45;

export const CustomerPhoneAuthModal: React.FC = () => {
  const {
    isPhoneAuthModalOpen,
    setIsPhoneAuthModalOpen,
    completePhoneAuthSession,
    showToast,
  } = useMarketplace();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [fullName, setFullName] = useState('');
  const [mobileDigits, setMobileDigits] = useState('');
  const [otpDigits, setOtpDigits] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const recaptchaContainerRef = useRef<HTMLDivElement | null>(null);
  const verifierRef = useRef<RecaptchaVerifier | null>(null);
  const confirmationRef = useRef<ConfirmationResult | null>(null);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((prev) => Math.max(0, prev - 1)), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  useEffect(() => {
    if (!isPhoneAuthModalOpen) {
      setStep('phone');
      setOtpDigits('');
      setErrorMsg(null);
      setSending(false);
      setVerifying(false);
      confirmationRef.current = null;
      if (verifierRef.current) {
        try {
          verifierRef.current.clear();
        } catch {
          // Ignore cleanup errors
        }
        verifierRef.current = null;
      }
    }
  }, [isPhoneAuthModalOpen]);

  if (!isPhoneAuthModalOpen) return null;

  const handleClose = () => {
    if (sending || verifying) return;
    setIsPhoneAuthModalOpen(false);
  };

  const handleSendOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setErrorMsg(null);

    if (mode === 'register' && fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name to register.');
      return;
    }

    const cleanDigits = normalizeIndianMobile(mobileDigits);
    if (!isValidIndianMobile(cleanDigits)) {
      setErrorMsg('Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.');
      return;
    }

    if (!recaptchaContainerRef.current) {
      setErrorMsg('Security verifier container is not ready. Please reopen and try again.');
      return;
    }

    setSending(true);
    if (verifierRef.current) {
      try {
        verifierRef.current.clear();
      } catch {
        // Ignore cleanup errors
      }
      verifierRef.current = null;
    }

    try {
      const { confirmationResult, verifier } = await sendIndianPhoneOtp(
        cleanDigits,
        recaptchaContainerRef.current
      );
      confirmationRef.current = confirmationResult;
      verifierRef.current = verifier;
      setStep('otp');
      setOtpDigits('');
      setCountdown(OTP_RESEND_SECONDS);
      showToast(`6-digit OTP sent to +91 ${cleanDigits}`);
    } catch (err) {
      setErrorMsg(formatPhoneAuthError(err));
    } finally {
      setSending(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!confirmationRef.current) {
      setErrorMsg('OTP session expired. Please request a new OTP.');
      setStep('phone');
      return;
    }

    const cleanOtp = otpDigits.replace(/\D/g, '');
    if (cleanOtp.length !== 6) {
      setErrorMsg('Please enter the complete 6-digit OTP.');
      return;
    }

    setVerifying(true);
    try {
      const user = await verifyIndianPhoneOtp(
        confirmationRef.current,
        cleanOtp,
        mode === 'register' ? fullName : undefined
      );
      await completePhoneAuthSession(user, mode === 'register' ? fullName : undefined);
    } catch (err) {
      setErrorMsg(formatPhoneAuthError(err));
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="phone-auth-modal-title"
    >
      <div className="bg-surface border border-border rounded-2xl max-w-md w-full p-6 shadow-xl flex flex-col gap-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-on-primary text-title-lg" aria-hidden="true">
                sms
              </span>
            </div>
            <div>
              <h2 id="phone-auth-modal-title" className="font-headline text-title-lg text-text-primary">
                {mode === 'login' ? 'Mobile Number Login' : 'Customer Registration'}
              </h2>
              <p className="font-label text-label-sm text-text-secondary">
                No email or password needed · Verified via +91 SMS OTP
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close mobile login modal"
            className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center text-text-secondary"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Login / Register Mode Switch */}
        {step === 'phone' && (
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-surface-container border border-border-subtle">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
              }}
              className={`py-2 rounded-lg font-body text-body-sm font-medium transition-colors ${
                mode === 'login'
                  ? 'bg-surface text-primary shadow-sm'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg(null);
              }}
              className={`py-2 rounded-lg font-body text-body-sm font-medium transition-colors ${
                mode === 'register'
                  ? 'bg-surface text-primary shadow-sm'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              New Register
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-error/10 border border-error/30 text-error font-body text-body-sm">
            {errorMsg}
          </div>
        )}

        {step === 'phone' ? (
          <form onSubmit={handleSendOtp} className="flex flex-col gap-4">
            {mode === 'register' && (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="cust-reg-name" className="font-label text-label-sm text-text-primary">
                  Full Name
                </label>
                <input
                  id="cust-reg-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Rajesh Sharma"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface-dim font-body text-body-sm text-text-primary focus:outline-none focus:border-primary"
                />
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label htmlFor="cust-mobile-input" className="font-label text-label-sm text-text-primary">
                10-Digit Indian Mobile Number
              </label>
              <div className="flex items-center rounded-xl border border-border bg-surface-dim focus-within:border-primary overflow-hidden">
                <span className="px-3.5 py-2.5 bg-surface-container border-r border-border font-body text-body-sm font-semibold text-text-primary select-none shrink-0">
                  🇮🇳 +91
                </span>
                <input
                  id="cust-mobile-input"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  required
                  value={mobileDigits}
                  onChange={(e) => setMobileDigits(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="9876543210"
                  className="w-full px-3.5 py-2.5 bg-transparent font-body text-body-sm text-text-primary tabular-nums focus:outline-none"
                />
              </div>
              <span className="font-label text-[11px] text-text-secondary">
                We will send a 6-digit verification code via Firebase Phone Authentication.
              </span>
            </div>

            <button
              type="submit"
              disabled={sending}
              className="w-full py-2.5 px-4 rounded-xl bg-primary hover:bg-primary-hover text-on-primary font-body text-body-sm font-medium transition-colors disabled:opacity-60"
            >
              {sending ? 'Sending 6-Digit OTP...' : 'Send 6-Digit OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
            <div className="p-3.5 rounded-xl bg-surface-container border border-border-subtle flex items-center justify-between gap-2">
              <div>
                <p className="font-label text-[11px] text-text-secondary">OTP sent to</p>
                <p className="font-body text-body-sm font-semibold text-text-primary tabular-nums">
                  +91 {normalizeIndianMobile(mobileDigits)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStep('phone');
                  setOtpDigits('');
                  setErrorMsg(null);
                }}
                className="font-label text-label-sm text-primary font-medium hover:underline"
              >
                Change Number
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="cust-otp-input" className="font-label text-label-sm text-text-primary">
                Enter 6-Digit OTP
              </label>
              <input
                id="cust-otp-input"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
                value={otpDigits}
                onChange={(e) => setOtpDigits(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="• • • • • •"
                className="w-full px-4 py-3 rounded-xl border border-border bg-surface-dim font-headline text-title-lg tracking-[0.45em] text-center text-text-primary tabular-nums focus:outline-none focus:border-primary"
              />
            </div>

            <div className="flex items-center justify-between text-body-sm">
              <span className="font-label text-label-sm text-text-secondary tabular-nums">
                {countdown > 0 ? `Resend OTP in ${countdown}s` : 'Didn’t receive the OTP?'}
              </span>
              <button
                type="button"
                disabled={countdown > 0 || sending}
                onClick={() => handleSendOtp()}
                className="font-label text-label-sm font-medium text-primary hover:underline disabled:text-text-muted disabled:no-underline disabled:cursor-not-allowed"
              >
                Resend OTP
              </button>
            </div>

            <button
              type="submit"
              disabled={verifying || otpDigits.length !== 6}
              className="w-full py-2.5 px-4 rounded-xl bg-primary hover:bg-primary-hover text-on-primary font-body text-body-sm font-medium transition-colors disabled:opacity-60"
            >
              {verifying ? 'Verifying OTP...' : 'Verify OTP & Login'}
            </button>
          </form>
        )}

        {/* Hidden Firebase reCAPTCHA container */}
        <div ref={recaptchaContainerRef} id="firebase-recaptcha-container" />
      </div>
    </div>
  );
};
