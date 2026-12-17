import React from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { GoogleSignInButton } from './GoogleSignInButton';

interface AdminAuthGateProps {
  portalTitle: string;
  children: React.ReactNode;
}

export const AdminAuthGate: React.FC<AdminAuthGateProps> = ({ portalTitle, children }) => {
  const {
    authReady,
    user,
    isAdminUser,
    isCustomerPhoneUser,
    isAdminSigningIn,
    adminAuthError,
    handleAdminSignIn,
    handleSignOut,
    navigate,
  } = useMarketplace();

  if (!authReady) {
    return (
      <main className="flex-1 bg-surface-dim flex items-center justify-center p-8">
        <div className="bg-surface border border-border rounded-xl p-8 max-w-md w-full flex flex-col items-center gap-4 shadow-sm">
          <div className="w-10 h-10 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
          <p className="font-body text-body-sm text-text-secondary">
            Verifying administrator credentials...
          </p>
        </div>
      </main>
    );
  }

  if (!isAdminUser) {
    return (
      <main className="flex-1 bg-surface-dim">
        <div className="max-w-2xl mx-auto px-6 py-12">
          <div className="bg-surface border border-border rounded-2xl p-8 shadow-sm flex flex-col gap-6">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-neutral text-on-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-headline-sm text-accent" aria-hidden="true">
                    admin_panel_settings
                  </span>
                </div>
                <div>
                  <span className="inline-flex px-2.5 py-0.5 rounded-full bg-neutral/10 text-neutral font-label text-label-sm font-medium">
                    Separate Admin Authentication
                  </span>
                  <h1 className="font-headline text-headline-sm text-text-primary mt-1">
                    {portalTitle} — Admin Login
                  </h1>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('home')}
                className="font-body text-body-sm text-primary font-medium hover:underline"
              >
                Back to Storefront
              </button>
            </div>

            <p className="font-body text-body-md text-text-secondary">
              Administrator tools are protected by a separate, role-verified Admin authentication
              system. Customer mobile OTP sessions cannot access Admin or KYC Verification controls.
            </p>

            {isCustomerPhoneUser && user && (
              <div className="p-4 rounded-xl bg-surface-container border border-border flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-label text-label-sm text-text-primary font-medium">
                    Signed in as Customer ({user.phoneNumber})
                  </p>
                  <p className="font-body text-body-sm text-text-secondary">
                    Sign in with your verified Super Admin Google account to switch into Admin
                    mode.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="px-3.5 py-1.5 rounded-lg border border-border bg-surface hover:bg-surface-dim font-label text-label-sm text-text-primary"
                >
                  Log Out Customer
                </button>
              </div>
            )}

            {adminAuthError && (
              <div className="p-4 rounded-xl bg-error/10 border border-error/30 text-error font-body text-body-sm">
                {adminAuthError}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <GoogleSignInButton
                onClick={handleAdminSignIn}
                disabled={isAdminSigningIn}
                label="Admin Sign in with Google"
              />
              <span className="font-label text-label-sm text-text-secondary">
                Verified by Firebase Auth &amp; Firestore Admin Rules
              </span>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return <>{children}</>;
};
