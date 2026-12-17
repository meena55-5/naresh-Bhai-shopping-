import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';

export const AdminControlCenterPage: React.FC = () => {
  const { products, orders, businessApps, tickets, navigate, showToast, handleSignOut } =
    useMarketplace();
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [fraudShieldActive, setFraudShieldActive] = useState(true);

  const pendingKycCount = businessApps.filter((a) => a.status === 'Pending Review').length;

  const handleDownloadAdminGstReport = () => {
    const lines = [
      'NARESH BHAI FOOTWEAR MARKETPLACE - ADMIN GST & SALES REPORT',
      `Active Products: ${products.length}`,
      `Total Orders Tracked: ${orders.length + 12477}`,
      `Pending KYC Reviews: ${pendingKycCount}`,
      `Open Support Tickets: ${tickets.length}`,
    ].join('\n');
    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'NareshBhai_GST_Sales_Summary.txt';
    link.click();
    URL.revokeObjectURL(url);
    showToast('GST & Sales summary downloaded');
  };

  return (
    <main className="flex-1 bg-surface-dim">
      {/* Top Admin Header */}
      <div className="bg-neutral text-on-primary border-b border-secondary/30 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-on-primary text-title-lg" aria-hidden="true">
                admin_panel_settings
              </span>
            </div>
            <div>
              <h1 className="font-headline text-title-lg text-on-primary">Admin Control Center</h1>
              <p className="font-label text-label-sm text-on-primary/85">
                Role-Based Access: Super Admin · 2FA Secured · Fraud Shield Active
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-success/20 text-on-primary font-label text-label-sm">
              Auto Backup: 02:00 AM OK
            </span>
            <button
              type="button"
              onClick={() => navigate('verification')}
              className="px-3.5 py-2 rounded-lg bg-accent text-neutral font-body text-body-sm font-medium tabular-nums"
            >
              Seller KYC Queue ({pendingKycCount})
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="px-3.5 py-2 rounded-lg bg-surface text-text-primary font-body text-body-sm font-medium"
            >
              View Live Site
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="px-3.5 py-2 rounded-lg border border-on-primary/30 text-on-primary hover:bg-on-primary/10 font-body text-body-sm font-medium"
            >
              Admin Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
        {/* Core KPI Metrics */}
        <section aria-label="Marketplace KPIs" className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-surface border border-border rounded-xl p-5 shadow-sm">
            <p className="font-label text-label-sm text-text-secondary">Total Sales</p>
            <p className="font-headline text-headline-md text-text-primary tabular-nums mt-1">
              ₹84,62,900
            </p>
            <p className="font-label text-label-sm text-primary-hover font-medium mt-1">
              +22.1% YoY
            </p>
          </div>
          <div className="bg-surface border border-border rounded-xl p-5 shadow-sm">
            <p className="font-label text-label-sm text-text-secondary">Total Orders</p>
            <p className="font-headline text-headline-md text-text-primary tabular-nums mt-1">
              {(12477 + orders.length).toLocaleString('en-IN')}
            </p>
            <p className="font-label text-label-sm text-text-secondary tabular-nums mt-1">
              Pending: 142 · Delivered: 11,980
            </p>
          </div>
          <div className="bg-surface border border-border rounded-xl p-5 shadow-sm">
            <p className="font-label text-label-sm text-text-secondary">
              Total Customers &amp; Sellers
            </p>
            <p className="font-headline text-headline-md text-text-primary tabular-nums mt-1">
              48,210 / {316 + businessApps.length}
            </p>
            <p className="font-label text-label-sm text-primary font-medium mt-1">
              B2B + Retail Verified
            </p>
          </div>
          <div className="bg-surface border border-border rounded-xl p-5 shadow-sm">
            <p className="font-label text-label-sm text-text-secondary">Total Products</p>
            <p className="font-headline text-headline-md text-text-primary tabular-nums mt-1">
              {products.length} Live SKUs
            </p>
            <p className="font-label text-label-sm text-text-secondary mt-1">
              14 Active Categories
            </p>
          </div>
        </section>

        {/* Management Modules Grid */}
        <section
          aria-label="Admin Management Modules"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
        >
          <div className="bg-surface border border-border rounded-xl p-5 flex flex-col justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                <span className="material-symbols-outlined">inventory</span>
              </span>
              <h2 className="font-title text-title-lg text-text-primary">Product &amp; Category</h2>
            </div>
            <p className="font-body text-body-sm text-text-secondary">
              Approve listings, manage 14 footwear categories, and monitor low stock alerts.
            </p>
            <button
              type="button"
              onClick={() => navigate('seller')}
              className="w-fit font-label text-label-sm text-primary font-medium hover:underline"
            >
              {products.length} Active Products →
            </button>
          </div>

          <div className="bg-surface border border-border rounded-xl p-5 flex flex-col justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                <span className="material-symbols-outlined">group</span>
              </span>
              <h2 className="font-title text-title-lg text-text-primary">Customer &amp; Seller</h2>
            </div>
            <p className="font-body text-body-sm text-text-secondary">
              Manage buyer accounts, B2B tiers, and review seller KYC documents.
            </p>
            <button
              type="button"
              onClick={() => navigate('verification')}
              className="w-fit font-label text-label-sm text-primary font-medium hover:underline"
            >
              {pendingKycCount} Pending Verifications →
            </button>
          </div>

          <div className="bg-surface border border-border rounded-xl p-5 flex flex-col justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                <span className="material-symbols-outlined">payments</span>
              </span>
              <h2 className="font-title text-title-lg text-text-primary">
                Payment &amp; Commission
              </h2>
            </div>
            <p className="font-body text-body-sm text-text-secondary">
              Configure 5% seller commission slabs, UPI/Card settlements, and refunds.
            </p>
            <button
              type="button"
              onClick={() => navigate('orders')}
              className="w-fit font-label text-label-sm text-primary font-medium hover:underline"
            >
              ₹4,23,145 Commission →
            </button>
          </div>

          <div className="bg-surface border border-border rounded-xl p-5 flex flex-col justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                <span className="material-symbols-outlined">confirmation_number</span>
              </span>
              <h2 className="font-title text-title-lg text-text-primary">Coupon &amp; Banners</h2>
            </div>
            <p className="font-body text-body-sm text-text-secondary">
              Launch festival discount codes, homepage hero banners, and flash offers.
            </p>
            <button
              type="button"
              onClick={() => navigate('marketing')}
              className="w-fit font-label text-label-sm text-primary font-medium hover:underline"
            >
              6 Active Campaigns →
            </button>
          </div>
        </section>

        {/* Reports Download, Invoice Management, Settings & Security */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-surface border border-border rounded-xl p-6 shadow-sm flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-3">
              <h2 className="font-headline text-title-lg text-text-primary">
                Reports Download &amp; Invoice Management
              </h2>
              <button
                type="button"
                onClick={handleDownloadAdminGstReport}
                className="inline-flex items-center gap-1.5 bg-primary hover:bg-primary-hover text-on-primary font-body text-body-sm font-medium px-4 py-2 rounded-lg"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  download
                </span>
                <span>Download GST &amp; Sales Report</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-body text-body-sm">
              <div className="p-4 rounded-lg bg-surface-dim border border-border-subtle">
                <p className="font-label text-label-sm text-text-secondary">Next Auto Invoice</p>
                <p className="font-medium text-text-primary tabular-nums mt-1">INV-2026-08493</p>
              </div>
              <div className="p-4 rounded-lg bg-surface-dim border border-border-subtle">
                <p className="font-label text-label-sm text-text-secondary">Pending Orders</p>
                <p className="font-medium text-text-primary tabular-nums mt-1">
                  142 Awaiting Dispatch
                </p>
              </div>
              <div className="p-4 rounded-lg bg-surface-dim border border-border-subtle">
                <p className="font-label text-label-sm text-text-secondary">
                  Delivered / Cancelled
                </p>
                <p className="font-medium text-text-primary tabular-nums mt-1">11,980 / 358</p>
              </div>
            </div>

            {/* Live Support Ticket Notifications Feed */}
            <div className="pt-2">
              <h3 className="font-label text-label-sm text-text-secondary mb-2">
                Recent Customer &amp; Seller Enquiry Tickets ({tickets.length})
              </h3>
              <div className="divide-y divide-border-subtle border border-border rounded-lg">
                {tickets.slice(0, 3).map((t) => (
                  <div
                    key={t.id}
                    className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-body-sm"
                  >
                    <div>
                      <span className="font-medium text-text-primary tabular-nums">
                        {t.ticketCode}
                      </span>{' '}
                      <span className="text-text-secondary">
                        · {t.ticketType} — {t.senderName}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary font-label text-label-sm">
                      {t.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-surface border border-border rounded-xl p-6 shadow-sm flex flex-col gap-4">
            <h2 className="font-headline text-title-lg text-text-primary border-b border-border-subtle pb-3">
              Website Settings &amp; Security
            </h2>
            <ul className="flex flex-col gap-3 font-body text-body-sm">
              <li className="flex items-center justify-between">
                <span className="text-text-secondary">Secure Admin Login (2FA)</span>
                <button
                  type="button"
                  onClick={() => {
                    setTwoFactorEnabled(!twoFactorEnabled);
                    showToast(`2FA ${!twoFactorEnabled ? 'Enabled' : 'Paused'}`);
                  }}
                  className="font-medium text-primary-hover hover:underline"
                >
                  {twoFactorEnabled ? 'Enabled' : 'Paused'}
                </button>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-text-secondary">Fraud Prevention &amp; COD Risk Check</span>
                <button
                  type="button"
                  onClick={() => {
                    setFraudShieldActive(!fraudShieldActive);
                    showToast(`COD Fraud Shield ${!fraudShieldActive ? 'Active' : 'Off'}`);
                  }}
                  className="font-medium text-primary-hover hover:underline"
                >
                  {fraudShieldActive ? 'Active' : 'Disabled'}
                </button>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-text-secondary">Automated Daily Cloud Backup</span>
                <span className="font-medium text-text-primary">02:00 AM IST</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-text-secondary">Role-Based Admin Access</span>
                <span className="font-medium text-primary">4 Roles Configured</span>
              </li>
            </ul>
          </div>
        </section>
      </div>
    </main>
  );
};
