import React from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { SmartImage } from '../components/SmartImage';

export const SellerVerificationPage: React.FC = () => {
  const {
    sellers,
    moderateSellerAccount,
    businessApps,
    updateVerificationStatus,
    navigate,
  } = useMarketplace();

  return (
    <main className="flex-1 bg-surface-dim">
      <div className="bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-neutral flex items-center justify-center">
              <span className="material-symbols-outlined text-on-primary text-title-lg" aria-hidden="true">
                verified_user
              </span>
            </div>
            <div>
              <h1 className="font-headline text-title-lg text-text-primary">
                Seller Verification &amp; B2B KYC Review
              </h1>
              <p className="font-label text-label-sm text-text-secondary">
                Verify Shop, GSTIN, Bank &amp; Multi-Vendor Seller Registrations
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('admin')}
            className="font-body text-body-sm text-primary font-medium hover:underline"
          >
            Back to Admin Control Center
          </button>
        </div>
      </div>

      <div className="max-w-7xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
        {/* Multi-Vendor Sellers Queue */}
        <section className="flex flex-col gap-4">
          <h2 className="font-headline text-headline-sm text-text-primary">
            Multi-Vendor Seller Registrations ({sellers.length})
          </h2>
          {sellers.map((s) => (
            <article
              key={s.uid}
              className="bg-surface border border-border rounded-xl p-6 shadow-sm flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-subtle pb-3">
                <div>
                  <span className="font-label text-label-sm text-[#1d4ed8] font-semibold">
                    {s.accountType} · Joined {s.joinedDate}
                  </span>
                  <h3 className="font-headline text-headline-sm text-text-primary">
                    {s.shopName}
                  </h3>
                  <p className="font-body text-body-sm text-text-secondary tabular-nums">
                    Owner: {s.ownerName} · Mobile: {s.mobile}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full font-label text-label-sm font-bold ${
                    s.status === 'Approved'
                      ? 'bg-emerald-50 text-emerald-700'
                      : s.status === 'Pending Approval'
                      ? 'bg-amber-50 text-amber-800'
                      : 'bg-red-50 text-red-700'
                  }`}
                >
                  {s.status}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-body-sm">
                <div className="p-3 rounded-lg bg-surface-dim border border-border-subtle">
                  <p className="font-label text-[11px] text-text-secondary">Shop Address</p>
                  <p className="font-medium">{s.address}</p>
                </div>
                <div className="p-3 rounded-lg bg-surface-dim border border-border-subtle">
                  <p className="font-label text-[11px] text-text-secondary">GSTIN &amp; PAN</p>
                  <p className="font-medium tabular-nums">GST: {s.gstin}</p>
                  <p className="font-label text-[12px] text-text-secondary tabular-nums">
                    PAN: {s.pan || 'N/A'}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-surface-dim border border-border-subtle">
                  <p className="font-label text-[11px] text-text-secondary">
                    Bank &amp; Commission
                  </p>
                  <p className="font-medium tabular-nums">
                    {s.bankAccount} ({s.ifsc})
                  </p>
                  <p className="font-label text-[12px] text-[#1d4ed8]">
                    Commission: {s.commissionPct}%
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                {s.status === 'Approved' ? (
                  <button
                    type="button"
                    onClick={() =>
                      moderateSellerAccount(s.uid, 'Suspended', 'Suspended during KYC audit.')
                    }
                    className="px-4 py-2 rounded-lg border border-error text-error font-body text-body-sm font-medium"
                  >
                    Suspend Seller
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        moderateSellerAccount(
                          s.uid,
                          'Rejected',
                          'GSTIN or bank verification failed.'
                        )
                      }
                      className="px-4 py-2 rounded-lg border border-error text-error font-body text-body-sm font-medium"
                    >
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => moderateSellerAccount(s.uid, 'Approved')}
                      className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-body text-body-sm font-semibold"
                    >
                      Approve Seller
                    </button>
                  </>
                )}
              </div>
            </article>
          ))}
        </section>

        {/* B2B Buyer Wholesale Applications */}
        <section className="flex flex-col gap-4">
          <h2 className="font-headline text-headline-sm text-text-primary">
            B2B Wholesale Buyer Applications ({businessApps.length})
          </h2>
          {businessApps.map((app) => (
            <article
              key={app.id}
              className="bg-surface border border-border rounded-xl p-6 shadow-sm flex flex-col gap-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-subtle pb-4">
                <div className="flex items-center gap-4">
                  <div className="w-24 h-16 rounded-lg overflow-hidden border border-border shrink-0 bg-surface-container">
                    <SmartImage
                      src={app.shopImageUrl}
                      alt={`Shop photo of ${app.businessName}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <span className="font-label text-label-sm text-primary font-medium">
                      {app.accountType} Application · {app.applicationCode}
                    </span>
                    <h3 className="font-headline text-headline-sm text-text-primary">
                      {app.businessName}
                    </h3>
                    <p className="font-body text-body-sm text-text-secondary">
                      Owner: {app.ownerName} · Mobile: {app.mobile}
                    </p>
                  </div>
                </div>

                <span
                  className={`px-3 py-1 rounded-full font-label text-label-sm font-medium ${
                    app.status === 'Approved'
                      ? 'bg-success/15 text-text-primary'
                      : app.status === 'Rejected'
                      ? 'bg-error/15 text-text-primary'
                      : 'bg-accent text-neutral'
                  }`}
                >
                  Verification Status: {app.status}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-3.5 rounded-lg bg-surface-dim border border-border-subtle">
                  <p className="font-label text-label-sm text-text-secondary">Business Address</p>
                  <p className="font-body text-body-sm text-text-primary font-medium">
                    {app.address}
                  </p>
                </div>
                <div className="p-3.5 rounded-lg bg-surface-dim border border-border-subtle">
                  <p className="font-label text-label-sm text-text-secondary">
                    GST &amp; PAN Details
                  </p>
                  <p className="font-body text-body-sm text-text-primary font-medium tabular-nums">
                    GST: {app.gstin}
                  </p>
                  <p className="font-label text-label-sm text-text-secondary tabular-nums">
                    PAN: {app.pan}
                  </p>
                </div>
                <div className="p-3.5 rounded-lg bg-surface-dim border border-border-subtle">
                  <p className="font-label text-label-sm text-text-secondary">Bank Details</p>
                  <p className="font-body text-body-sm text-text-primary font-medium tabular-nums">
                    {app.bankAccount}
                  </p>
                  <p className="font-label text-label-sm text-text-secondary">IFSC: {app.ifsc}</p>
                </div>
                <div className="p-3.5 rounded-lg bg-surface-dim border border-border-subtle">
                  <p className="font-label text-label-sm text-text-secondary">
                    Business Documents
                  </p>
                  <p className="font-body text-body-sm text-primary font-medium">
                    {app.docsSummary}
                  </p>
                  <p className="font-label text-label-sm text-text-secondary">
                    {app.partyToPartyEnabled ? 'Party-to-Party Enabled' : 'Standard Listing'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => updateVerificationStatus(app.id, 'Rejected')}
                  className="px-5 py-2.5 rounded-lg border border-error text-text-primary hover:bg-error/10 font-body text-body-sm font-medium transition-colors"
                >
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() => updateVerificationStatus(app.id, 'Approved')}
                  className="px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-on-primary font-body text-body-sm font-medium transition-colors"
                >
                  Approve B2B Buyer
                </button>
              </div>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
};
