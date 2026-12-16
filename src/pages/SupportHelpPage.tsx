import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';

export const SupportHelpPage: React.FC = () => {
  const { submitSupportTicket, navigate } = useMarketplace();
  const [orderRef, setOrderRef] = useState('');
  const [category, setCategory] = useState('Wrong Size / Colour Delivered');
  const [details, setDetails] = useState('');
  const [createdCode, setCreatedCode] = useState<string | null>(null);

  const handleComplaintSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const tkt = await submitSupportTicket({
      ticketType: 'Customer Complaint',
      senderName: 'Support Center User',
      contactInfo: orderRef,
      category,
      details,
    });
    setCreatedCode(tkt.ticketCode);
    setOrderRef('');
    setDetails('');
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 flex flex-col gap-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-on-primary text-title-lg" aria-hidden="true">
              support_agent
            </span>
          </div>
          <div>
            <h1 className="font-headline text-headline-sm text-text-primary">
              Help Centre &amp; Customer Support
            </h1>
            <p className="font-label text-label-sm text-text-secondary">
              WhatsApp Support, Complaints, FAQs &amp; Policies
            </p>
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

      {/* Quick Contact Channels */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-surface-dim border border-border rounded-xl p-6 flex flex-col gap-3">
          <span className="w-10 h-10 rounded-lg bg-success/15 text-text-primary flex items-center justify-center">
            <span className="material-symbols-outlined" aria-hidden="true">
              chat
            </span>
          </span>
          <h2 className="font-headline text-title-lg text-text-primary">WhatsApp Support</h2>
          <p className="font-body text-body-sm text-text-secondary">
            Instant order updates, size guidance, and bulk inquiry chat (9 AM – 9 PM IST).
          </p>
          <span className="font-body text-body-sm font-medium text-primary tabular-nums">
            +91 98765 00112 →
          </span>
        </div>

        <div className="bg-surface-dim border border-border rounded-xl p-6 flex flex-col gap-3">
          <span className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
            <span className="material-symbols-outlined" aria-hidden="true">
              call
            </span>
          </span>
          <h2 className="font-headline text-title-lg text-text-primary">Contact Us</h2>
          <p className="font-body text-body-sm text-text-secondary">
            Speak directly with our Agra &amp; Mumbai support desk for retail or B2B queries.
          </p>
          <button
            type="button"
            onClick={() => navigate('contact')}
            className="w-fit font-body text-body-sm font-medium text-primary hover:underline"
          >
            care@nareshbhaifootwear.in →
          </button>
        </div>

        <div className="bg-surface-dim border border-border rounded-xl p-6 flex flex-col gap-3">
          <span className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
            <span className="material-symbols-outlined" aria-hidden="true">
              help
            </span>
          </span>
          <h2 className="font-headline text-title-lg text-text-primary">Help Centre</h2>
          <p className="font-body text-body-sm text-text-secondary">
            Guides for UK/India shoe sizing, GST invoice downloads, and courier tracking.
          </p>
          <button
            type="button"
            onClick={() => navigate('orders')}
            className="w-fit font-body text-body-sm font-medium text-primary hover:underline"
          >
            Track an Order →
          </button>
        </div>
      </section>

      {/* Complaint Registration & FAQs */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleComplaintSubmit}
          className="lg:col-span-6 bg-surface border border-border rounded-xl p-6 shadow-sm flex flex-col gap-4"
        >
          <h2 className="font-headline text-headline-sm text-text-primary">
            Complaint Registration
          </h2>
          <p className="font-body text-body-sm text-text-secondary">
            Log a delivery, sizing, or payment issue for 24-hour resolution.
          </p>
          <input
            type="text"
            required
            value={orderRef}
            onChange={(e) => setOrderRef(e.target.value)}
            placeholder="Order ID (e.g. ORD-77412)"
            className="bg-surface border border-border rounded-lg px-3.5 py-2.5 text-body-sm"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-surface border border-border rounded-lg px-3.5 py-2.5 text-body-sm"
          >
            <option>Wrong Size / Colour Delivered</option>
            <option>Damaged Packaging or Product</option>
            <option>Refund / Payment Pending</option>
            <option>Wholesale MOQ / Party Billing Issue</option>
          </select>
          <textarea
            rows={3}
            required
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Describe your issue..."
            className="bg-surface border border-border rounded-lg px-3.5 py-2.5 text-body-sm"
          />
          <div className="flex items-center justify-between gap-4">
            {createdCode && (
              <span className="font-body text-body-sm text-success font-medium tabular-nums">
                Ticket {createdCode} registered!
              </span>
            )}
            <button
              type="submit"
              className="ml-auto bg-primary hover:bg-primary-hover text-on-primary font-body text-body-sm font-medium px-5 py-2.5 rounded-lg"
            >
              Submit Complaint
            </button>
          </div>
        </form>

        <div className="lg:col-span-6 flex flex-col gap-4">
          <h2 className="font-headline text-headline-sm text-text-primary">
            Frequently Asked Questions
          </h2>
          <div className="bg-surface border border-border rounded-xl divide-y divide-border-subtle">
            <details open className="p-4">
              <summary className="font-body text-body-sm font-medium text-text-primary cursor-pointer">
                How does All-India Delivery &amp; Return work?
              </summary>
              <p className="font-body text-body-sm text-text-secondary mt-2">
                We ship to 24,000+ PIN codes via Delhivery &amp; BlueDart. Unused footwear with
                original box can be returned or replaced within 30 days.
              </p>
            </details>
            <details className="p-4">
              <summary className="font-body text-body-sm font-medium text-text-primary cursor-pointer">
                What is the Minimum Order Quantity (MOQ) for Wholesale?
              </summary>
              <p className="font-body text-body-sm text-text-secondary mt-2">
                Wholesale pricing starts at 10–24 pairs per SKU depending on the manufacturer.
                Registered Retailers get instant B2B GST invoices.
              </p>
            </details>
            <details className="p-4">
              <summary className="font-body text-body-sm font-medium text-text-primary cursor-pointer">
                How fast are UPI &amp; Card refunds processed?
              </summary>
              <p className="font-body text-body-sm text-text-secondary mt-2">
                UPI refunds (Google Pay, PhonePe) settle within 24 hours of pickup; card and
                net-banking refunds take 3–5 business days.
              </p>
            </details>
          </div>
        </div>
      </section>

      {/* Legal & Policy Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-border-subtle pt-8">
        <div className="bg-surface border border-border rounded-xl p-5">
          <h3 className="font-title text-title-lg text-text-primary mb-1.5">
            Return &amp; Refund Policy
          </h3>
          <p className="font-body text-body-sm text-text-secondary">
            30-day free size exchange and full refund to original payment method upon quality check.
          </p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-5">
          <h3 className="font-title text-title-lg text-text-primary mb-1.5">Privacy Policy</h3>
          <p className="font-body text-body-sm text-text-secondary">
            Encrypted GST, PAN, bank, and address records protected under Indian IT &amp; data
            privacy standards.
          </p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-5">
          <h3 className="font-title text-title-lg text-text-primary mb-1.5">
            Terms &amp; Conditions
          </h3>
          <p className="font-body text-body-sm text-text-secondary">
            Covers retail purchases, party-to-party wholesale contracts, seller commissions, and
            courier SLA.
          </p>
        </div>
      </section>
    </main>
  );
};
