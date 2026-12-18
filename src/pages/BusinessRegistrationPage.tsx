import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { BusinessAccountType } from '../types';

const ROLE_CARDS: {
  role: BusinessAccountType;
  icon: string;
  desc: string;
}[] = [
  {
    role: 'Manufacturer',
    icon: 'factory',
    desc: 'Factory-direct bulk catalog upload, MOQ slabs, and distributor supply.',
  },
  {
    role: 'Wholesaler',
    icon: 'warehouse',
    desc: 'Multi-brand carton lots, party-to-party billing, and regional fulfillment.',
  },
  {
    role: 'Distributor',
    icon: 'local_shipping',
    desc: 'State-wide territory stock, sub-dealer orders, and credit settlement.',
  },
  {
    role: 'Retailer',
    icon: 'storefront',
    desc: 'Access wholesale rates, low MOQ assortments, and GST input credit.',
  },
];

export const BusinessRegistrationPage: React.FC = () => {
  const { submitBusinessRegistration, navigate } = useMarketplace();

  const [selectedRole, setSelectedRole] = useState<BusinessAccountType>('Manufacturer');
  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [gstin, setGstin] = useState('');
  const [pan, setPan] = useState('');
  const [address, setAddress] = useState('');
  const [bankAccount, setBankAccount] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [partyToParty, setPartyToParty] = useState(true);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await submitBusinessRegistration({
      accountType: selectedRole,
      businessName,
      ownerName,
      mobile,
      email,
      gstin,
      pan,
      address,
      bankAccount,
      ifsc,
      partyToPartyEnabled: partyToParty,
    });
    setSubmittedCode(created.applicationCode);
    setBusinessName('');
    setOwnerName('');
    setMobile('');
    setEmail('');
    setGstin('');
    setPan('');
    setAddress('');
    setBankAccount('');
    setIfsc('');
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-primary/10 text-primary-hover font-label text-label-sm font-medium mb-3">
            Wholesale Business System
          </span>
          <h1 className="font-headline text-headline-lg text-text-primary mb-2">
            Register Your Business Account
          </h1>
          <p className="font-body text-body-md text-text-secondary max-w-prose">
            Choose your business role to unlock dedicated party-to-party pricing, bulk Minimum
            Order Quantity (MOQ) slabs, and direct GST invoicing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('seller')}
            className="px-4 py-2 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-body text-[13px] font-semibold"
          >
            Become a Marketplace Seller (+91 OTP) →
          </button>
          <button
            type="button"
            onClick={() => navigate('verification')}
            className="font-body text-body-sm text-primary font-medium hover:underline"
          >
            Check KYC Queue →
          </button>
        </div>
      </div>

      {/* 4 Separate Business Account Types */}
      <section
        aria-label="Business Account Types"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10"
      >
        {ROLE_CARDS.map((card) => {
          const active = selectedRole === card.role;
          return (
            <button
              key={card.role}
              type="button"
              onClick={() => setSelectedRole(card.role)}
              className={`text-left bg-surface rounded-xl p-5 flex flex-col gap-2 shadow-sm transition-colors ${
                active ? 'border-2 border-primary' : 'border border-border hover:border-primary'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`w-10 h-10 rounded-lg text-primary flex items-center justify-center ${
                    active ? 'bg-primary/10' : 'bg-surface-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    {card.icon}
                  </span>
                </span>
                {active && (
                  <span className="px-2.5 py-0.5 rounded-full bg-primary text-on-primary font-label text-label-sm">
                    Selected
                  </span>
                )}
              </div>
              <h2 className="font-title text-title-lg text-text-primary mt-1">{card.role}</h2>
              <p className="font-body text-body-sm text-text-secondary">{card.desc}</p>
            </button>
          );
        })}
      </section>

      {/* Registration Form & Account Benefits */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-surface border border-border rounded-xl p-6 md:p-8 flex flex-col gap-6 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-border-subtle pb-4">
            <div>
              <h2 className="font-headline text-headline-sm text-text-primary">
                {selectedRole} Registration
              </h2>
              <p className="font-body text-body-sm text-text-secondary">
                Complete your KYC &amp; Party-to-Party business profile for instant verification.
              </p>
            </div>
            <span className="font-label text-label-sm text-primary font-medium">Step 1 of 1</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-sm text-text-primary font-medium">
                Registered Business / Shop Name
              </label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g., Apex Footwear Industries Pvt. Ltd."
                className="bg-surface border border-border focus:border-primary rounded-lg px-3.5 py-2.5 font-body text-body-sm text-text-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-sm text-text-primary font-medium">
                Authorized Owner / Partner Name
              </label>
              <input
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="e.g., Rajeshwar Sharma"
                className="bg-surface border border-border focus:border-primary rounded-lg px-3.5 py-2.5 font-body text-body-sm text-text-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-sm text-text-primary font-medium">
                Mobile Number (WhatsApp Enabled)
              </label>
              <input
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="+91 98765 43210"
                className="bg-surface border border-border focus:border-primary rounded-lg px-3.5 py-2.5 font-body text-body-sm text-text-primary tabular-nums"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-sm text-text-primary font-medium">
                Business Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="accounts@apexfootwear.in"
                className="bg-surface border border-border focus:border-primary rounded-lg px-3.5 py-2.5 font-body text-body-sm text-text-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-sm text-text-primary font-medium">
                GSTIN Number
              </label>
              <input
                type="text"
                required
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                placeholder="27AABCU9603R1ZM"
                className="bg-surface border border-border focus:border-primary rounded-lg px-3.5 py-2.5 font-body text-body-sm text-text-primary uppercase"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-sm text-text-primary font-medium">
                Business PAN Number
              </label>
              <input
                type="text"
                required
                value={pan}
                onChange={(e) => setPan(e.target.value)}
                placeholder="AABCU9603R"
                className="bg-surface border border-border focus:border-primary rounded-lg px-3.5 py-2.5 font-body text-body-sm text-text-primary uppercase"
              />
            </div>

            <div className="md:col-span-2 flex flex-col gap-1.5">
              <label className="font-label text-label-sm text-text-primary font-medium">
                Warehouse / Shop Full Address &amp; PIN Code
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Plot 42, Leather & Footwear Industrial Estate, Agra, UP - 282001"
                className="bg-surface border border-border focus:border-primary rounded-lg px-3.5 py-2.5 font-body text-body-sm text-text-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-sm text-text-primary font-medium">
                Settlement Bank Account Number
              </label>
              <input
                type="text"
                required
                value={bankAccount}
                onChange={(e) => setBankAccount(e.target.value)}
                placeholder="XXXX-XXXX-4821"
                className="bg-surface border border-border focus:border-primary rounded-lg px-3.5 py-2.5 font-body text-body-sm text-text-primary tabular-nums"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-sm text-text-primary font-medium">
                IFSC Code
              </label>
              <input
                type="text"
                required
                value={ifsc}
                onChange={(e) => setIfsc(e.target.value)}
                placeholder="HDFC0001245"
                className="bg-surface border border-border focus:border-primary rounded-lg px-3.5 py-2.5 font-body text-body-sm text-text-primary uppercase"
              />
            </div>
          </div>

          <div className="bg-surface-dim border border-border rounded-lg p-4 flex items-start gap-3">
            <input
              id="party-agree"
              type="checkbox"
              checked={partyToParty}
              onChange={(e) => setPartyToParty(e.target.checked)}
              className="mt-1 rounded border-border text-primary focus:ring-primary"
            />
            <label htmlFor="party-agree" className="font-body text-body-sm text-text-secondary">
              Enable <strong className="text-text-primary">Party-to-Party Business</strong> mode
              for direct B2B negotiations, custom MOQ quotes, and automated GST tax invoices.
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            {submittedCode && (
              <span className="font-body text-body-sm text-success font-medium">
                Application {submittedCode} submitted for Seller Verification!
              </span>
            )}
            <button
              type="submit"
              className="ml-auto inline-flex items-center gap-2 bg-primary hover:bg-primary-hover text-on-primary font-body text-body-sm font-medium px-6 py-3 rounded-lg transition-colors"
            >
              Submit Business Registration
            </button>
          </div>
        </form>

        {/* Account Privileges Summary */}
        <aside className="lg:col-span-4 bg-surface-dim border border-border rounded-xl p-6 flex flex-col gap-5">
          <h3 className="font-headline text-title-lg text-text-primary">
            {selectedRole} Account Perks
          </h3>
          <ul className="flex flex-col gap-3.5">
            <li className="flex items-start gap-3">
              <span className="material-symbols-outlined text-primary text-title-lg" aria-hidden="true">
                sell
              </span>
              <div>
                <p className="font-body text-body-sm font-medium text-text-primary">
                  Dual Wholesale &amp; Retail Pricing
                </p>
                <p className="font-body text-body-sm text-text-secondary">
                  Set separate MRP and tiered bulk rates per SKU.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="material-symbols-outlined text-primary text-title-lg" aria-hidden="true">
                inventory_2
              </span>
              <div>
                <p className="font-body text-body-sm font-medium text-text-primary">
                  Custom MOQ Rules
                </p>
                <p className="font-body text-body-sm text-text-secondary">
                  Enforce minimum carton or pair quantities (e.g. 12, 24, 60 pairs).
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="material-symbols-outlined text-primary text-title-lg" aria-hidden="true">
                handshake
              </span>
              <div>
                <p className="font-body text-body-sm font-medium text-text-primary">
                  Party-to-Party Direct Trade
                </p>
                <p className="font-body text-body-sm text-text-secondary">
                  Connect directly with verified wholesalers and retailers across India.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="material-symbols-outlined text-primary text-title-lg" aria-hidden="true">
                receipt_long
              </span>
              <div>
                <p className="font-body text-body-sm font-medium text-text-primary">
                  Automated Payouts &amp; GST
                </p>
                <p className="font-body text-body-sm text-text-secondary">
                  Transparent commission ledger with scheduled bank settlements.
                </p>
              </div>
            </li>
          </ul>
        </aside>
      </div>
    </main>
  );
};
