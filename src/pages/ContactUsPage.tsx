import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { TicketType } from '../types';

export const ContactUsPage: React.FC = () => {
  const { tickets, submitSupportTicket, navigate } = useMarketplace();
  const [activeTab, setActiveTab] = useState<'complaint' | 'seller' | 'partnership'>('complaint');

  const [senderName, setSenderName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [category, setCategory] = useState('Delivery Delay / Courier Issue');
  const [details, setDetails] = useState('');
  const [latestTicketCode, setLatestTicketCode] = useState(
    tickets[0]?.ticketCode || '#NB-TKT-2026-4819'
  );
  const [adminNotificationMsg, setAdminNotificationMsg] = useState(
    'Real-time alert sent to Admin Control Center: New enquiry logged and queued for 2-hour SLA response.'
  );

  const tabTicketMap: Record<'complaint' | 'seller' | 'partnership', TicketType> = {
    complaint: 'Customer Complaint',
    seller: 'Seller Enquiry',
    partnership: 'Business Partnership',
  };

  const handleTabSwitch = (next: 'complaint' | 'seller' | 'partnership') => {
    setActiveTab(next);
    if (next === 'complaint') setCategory('Delivery Delay / Courier Issue');
    if (next === 'seller') setCategory('Manufacturer');
    if (next === 'partnership') setCategory('Institutional / School Bulk Supply');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ticketType = tabTicketMap[activeTab];
    const created = await submitSupportTicket({
      ticketType,
      senderName,
      contactInfo,
      category,
      details,
    });
    setLatestTicketCode(created.ticketCode);
    setAdminNotificationMsg(
      `Admin Notification sent for ${ticketType} (${created.ticketCode}). Assigned to support desk.`
    );
    setSenderName('');
    setContactInfo('');
    setDetails('');
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 flex flex-col gap-10">
      {/* Company Profile & Direct Contact Channels */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-5 bg-neutral text-on-primary rounded-xl p-8 flex flex-col justify-between gap-6 shadow-sm">
          <div className="flex flex-col gap-3">
            <span className="inline-flex w-fit px-3 py-1 rounded-full bg-accent text-neutral font-label text-label-sm font-medium">
              Company Profile
            </span>
            <h1 className="font-headline text-headline-md text-on-primary">
              Naresh Bhai Footwear Marketplace
            </h1>
            <p className="font-body text-body-sm text-on-primary/90 text-pretty">
              Connecting India’s leading footwear manufacturers, wholesalers, distributors, and
              retail shoppers since 1998. Operating from Agra’s footwear manufacturing hub and
              Mumbai’s commercial headquarters with 24,000+ deliverable PIN codes.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 border-t border-secondary/30 pt-5 font-body text-body-sm">
            <div>
              <p className="font-label text-label-sm text-accent">Registered GSTIN</p>
              <p className="font-medium text-on-primary tabular-nums mt-0.5">27AABCN4482K1Z4</p>
            </div>
            <div>
              <p className="font-label text-label-sm text-accent">Business Hours</p>
              <p className="font-medium text-on-primary mt-0.5">Mon–Sat, 9 AM – 8 PM</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-surface border border-border rounded-xl p-6 flex flex-col justify-between gap-4 shadow-sm">
            <div className="flex flex-col gap-2">
              <span className="w-11 h-11 rounded-xl bg-success/15 text-text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  chat
                </span>
              </span>
              <h2 className="font-title text-title-lg text-text-primary mt-1">WhatsApp Contact</h2>
              <p className="font-body text-body-sm text-text-secondary">
                Quick order help, catalog PDFs, and bulk MOQ quotes.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <p className="font-body text-body-sm font-medium text-text-primary tabular-nums">
                +91 98765 00112
              </p>
              <a
                href="#enquiry-forms"
                className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-on-primary font-body text-body-sm font-medium transition-colors"
              >
                Chat on WhatsApp
              </a>
            </div>
          </div>

          <div className="bg-surface border border-border rounded-xl p-6 flex flex-col justify-between gap-4 shadow-sm">
            <div className="flex flex-col gap-2">
              <span className="w-11 h-11 rounded-xl bg-primary/10 text-primary-hover flex items-center justify-center">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  call
                </span>
              </span>
              <h2 className="font-title text-title-lg text-text-primary mt-1">Direct Calling</h2>
              <p className="font-body text-body-sm text-text-secondary">
                Speak with our retail care or B2B trade desk directly.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <p className="font-body text-body-sm font-medium text-text-primary tabular-nums">
                1800-202-4488
              </p>
              <a
                href="tel:+9118002024488"
                className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-surface-container hover:bg-surface-dim border border-border text-text-primary font-body text-body-sm font-medium transition-colors"
              >
                Call Support Desk
              </a>
            </div>
          </div>

          <div className="bg-surface border border-border rounded-xl p-6 flex flex-col justify-between gap-4 shadow-sm">
            <div className="flex flex-col gap-2">
              <span className="w-11 h-11 rounded-xl bg-primary/10 text-primary-hover flex items-center justify-center">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  mail
                </span>
              </span>
              <h2 className="font-title text-title-lg text-text-primary mt-1">Email Support</h2>
              <p className="font-body text-body-sm text-text-secondary">
                For GST invoices, seller KYC, and formal complaints.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <p className="font-body text-body-sm font-medium text-text-primary break-all">
                care@nareshbhaifootwear.in
              </p>
              <a
                href="#enquiry-forms"
                className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-surface-container hover:bg-surface-dim border border-border text-text-primary font-body text-body-sm font-medium transition-colors"
              >
                Send Email Ticket
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Enquiry Forms + Visual Map & Offices */}
      <section id="enquiry-forms" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-surface border border-border rounded-xl p-6 md:p-8 shadow-sm flex flex-col gap-6">
          <div>
            <h2 className="font-headline text-headline-sm text-text-primary">
              Submit an Enquiry or Complaint
            </h2>
            <p className="font-body text-body-sm text-text-secondary">
              Select a form below to generate a Support Ticket Number and notify our Admin team
              instantly.
            </p>
          </div>

          <div
            className="flex flex-wrap gap-2 border-b border-border pb-4"
            role="tablist"
            aria-label="Enquiry Form Types"
          >
            <button
              type="button"
              onClick={() => handleTabSwitch('complaint')}
              className={`px-4 py-2 rounded-lg font-body text-body-sm font-medium transition-colors ${
                activeTab === 'complaint'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container text-text-primary hover:bg-surface-dim border border-border'
              }`}
            >
              Customer Complaint Form
            </button>
            <button
              type="button"
              onClick={() => handleTabSwitch('seller')}
              className={`px-4 py-2 rounded-lg font-body text-body-sm font-medium transition-colors ${
                activeTab === 'seller'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container text-text-primary hover:bg-surface-dim border border-border'
              }`}
            >
              Seller Enquiry Form
            </button>
            <button
              type="button"
              onClick={() => handleTabSwitch('partnership')}
              className={`px-4 py-2 rounded-lg font-body text-body-sm font-medium transition-colors ${
                activeTab === 'partnership'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container text-text-primary hover:bg-surface-dim border border-border'
              }`}
            >
              Business Partnership Form
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-sm text-text-primary font-medium">
                  {activeTab === 'complaint'
                    ? 'Customer Name'
                    : activeTab === 'seller'
                    ? 'Shop / Factory Name'
                    : 'Organization / Brand Name'}
                </label>
                <input
                  type="text"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder={
                    activeTab === 'complaint'
                      ? 'e.g., Rohan Verma'
                      : activeTab === 'seller'
                      ? 'e.g., Bharat Footwear House'
                      : 'e.g., Horizon Logistics'
                  }
                  className="bg-surface border border-border rounded-lg px-3.5 py-2.5 text-body-sm"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-sm text-text-primary font-medium">
                  {activeTab === 'complaint'
                    ? 'Order ID & Mobile'
                    : activeTab === 'seller'
                    ? 'Mobile Number / GSTIN'
                    : 'Contact Email / Mobile'}
                </label>
                <input
                  type="text"
                  required
                  value={contactInfo}
                  onChange={(e) => setContactInfo(e.target.value)}
                  placeholder="ORD-77412 / +91 98250 11223"
                  className="bg-surface border border-border rounded-lg px-3.5 py-2.5 text-body-sm tabular-nums"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-sm text-text-primary font-medium">
                {activeTab === 'complaint'
                  ? 'Complaint Category'
                  : activeTab === 'seller'
                  ? 'Business Role'
                  : 'Partnership Type'}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="bg-surface border border-border rounded-lg px-3.5 py-2.5 text-body-sm"
              >
                {activeTab === 'complaint' && (
                  <>
                    <option>Delivery Delay / Courier Issue</option>
                    <option>Wrong Size or Colour Received</option>
                    <option>Refund / Payment Settlement Issue</option>
                    <option>Product Quality Concern</option>
                  </>
                )}
                {activeTab === 'seller' && (
                  <>
                    <option>Manufacturer</option>
                    <option>Wholesaler</option>
                    <option>Distributor</option>
                    <option>Retailer</option>
                  </>
                )}
                {activeTab === 'partnership' && (
                  <>
                    <option>Institutional / School Bulk Supply</option>
                    <option>Courier &amp; All-India Logistics Partner</option>
                    <option>Regional Franchise / Distribution Hub</option>
                    <option>Brand Co-Marketing &amp; Affiliate</option>
                  </>
                )}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-sm text-text-primary font-medium">
                {activeTab === 'complaint'
                  ? 'Complaint Details'
                  : activeTab === 'seller'
                  ? 'Product Categories & Monthly Capacity'
                  : 'Partnership Proposal'}
              </label>
              <textarea
                rows={3}
                required
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Share complete details so our team can respond promptly..."
                className="bg-surface border border-border rounded-lg px-3.5 py-2.5 text-body-sm"
              />
            </div>

            <button
              type="submit"
              className="w-fit bg-primary hover:bg-primary-hover text-on-primary font-body text-body-sm font-medium px-6 py-2.5 rounded-lg transition-colors"
            >
              {activeTab === 'complaint'
                ? 'Register Complaint & Get Ticket'
                : activeTab === 'seller'
                ? 'Submit Seller Enquiry'
                : 'Submit Partnership Proposal'}
            </button>
          </form>

          {/* Live Support Ticket & Admin Notification */}
          <div className="bg-surface-dim border border-primary rounded-xl p-5 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-hover text-title-lg" aria-hidden="true">
                  confirmation_number
                </span>
                <span className="font-headline text-title-lg text-text-primary tabular-nums">
                  Support Ticket: {latestTicketCode}
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-success/15 text-text-primary font-label text-label-sm font-medium">
                Admin Notified
              </span>
            </div>
            <p className="font-body text-body-sm text-text-secondary">{adminNotificationMsg}</p>
          </div>
        </div>

        {/* Right: Visual Map Location & Offices */}
        <aside className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-surface border border-border rounded-xl overflow-hidden shadow-sm">
            <div className="relative bg-surface-container h-64 flex items-center justify-center overflow-hidden border-b border-border">
              <svg
                className="absolute inset-0 w-full h-full"
                viewBox="0 0 600 300"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <rect width="600" height="300" fill="#f1f5f9" />
                <path
                  d="M0 90H600M0 190H600M140 0V300M340 0V300M480 0V300"
                  stroke="#e2e8f0"
                  strokeWidth="6"
                />
                <path
                  d="M40 260L220 140L440 160L580 50"
                  stroke="#cbd5e1"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                <circle cx="300" cy="145" r="36" fill="#2563eb" fillOpacity="0.15" />
                <circle cx="300" cy="145" r="14" fill="#2563eb" />
                <circle cx="300" cy="145" r="5" fill="#ffffff" />
              </svg>
              <div className="relative z-10 mt-24 bg-surface border border-border rounded-lg px-4 py-2 shadow-md flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-hover text-title-lg" aria-hidden="true">
                  location_on
                </span>
                <span className="font-body text-body-sm font-medium text-text-primary">
                  Naresh Bhai Footwear Hub, Agra &amp; Mumbai
                </span>
              </div>
            </div>

            <div className="p-6 flex flex-col gap-4">
              <h2 className="font-headline text-title-lg text-text-primary">
                Office Locations &amp; Trade Hubs
              </h2>
              <div className="flex flex-col gap-3 font-body text-body-sm">
                <div>
                  <p className="font-medium text-text-primary">
                    Manufacturing &amp; Wholesale Hub (Agra)
                  </p>
                  <p className="text-text-secondary">
                    Plot 42, Hing Ki Mandi Footwear Market, Agra, Uttar Pradesh - 282003
                  </p>
                </div>
                <div>
                  <p className="font-medium text-text-primary">
                    Corporate &amp; Retail Support Office (Mumbai)
                  </p>
                  <p className="text-text-secondary">
                    Unit 304, Trade Center, Lower Parel, Mumbai, Maharashtra - 400013
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-surface border border-border rounded-xl p-6 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="font-title text-title-lg text-text-primary">
                Admin Enquiry Notification
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary-hover font-label text-label-sm font-medium">
                {tickets.length} Active
              </span>
            </div>
            <p className="font-body text-body-sm text-text-secondary">
              Every Customer Complaint, Seller Enquiry, and Partnership submission triggers an
              instant ticket alert inside the Admin Control Center.
            </p>
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="w-fit font-body text-body-sm font-medium text-primary-hover hover:underline"
            >
              Open Admin Control Center →
            </button>
          </div>
        </aside>
      </section>
    </main>
  );
};
