import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';

export const AddressSelectorModal: React.FC = () => {
  const {
    isAddressModalOpen,
    setIsAddressModalOpen,
    deliveryAddresses,
    selectedAddress,
    selectDeliveryAddress,
    addDeliveryAddress,
    deleteDeliveryAddress,
  } = useMarketplace();

  const [showAddForm, setShowAddForm] = useState(false);
  const [label, setLabel] = useState('Home');
  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pinCode, setPinCode] = useState('');

  if (!isAddressModalOpen) return null;

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientName.trim() || !city.trim() || !/^[0-9]{6}$/.test(pinCode.trim())) return;
    addDeliveryAddress({
      label: label.trim() || 'Home',
      recipientName: recipientName.trim(),
      phone: phone.trim(),
      street: street.trim() || `${city.trim()} Main Road`,
      city: city.trim(),
      state: stateName.trim() || 'India',
      pinCode: pinCode.trim(),
    });
    setShowAddForm(false);
    setRecipientName('');
    setStreet('');
    setCity('');
    setStateName('');
    setPinCode('');
    setIsAddressModalOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="address-modal-title"
      className="fixed inset-0 z-50 bg-neutral/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="bg-surface w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl shadow-2xl border border-border overflow-hidden max-h-[88vh] flex flex-col">
        <div className="px-5 py-4 bg-[#1d4ed8] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-amber-300" aria-hidden="true">
              location_on
            </span>
            <div>
              <h2 id="address-modal-title" className="font-headline text-title-lg text-white">
                Choose Delivery Location
              </h2>
              <p className="font-label text-[11px] text-blue-100">
                All-India Express Courier &amp; B2B Transport PIN check
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsAddressModalOpen(false)}
            aria-label="Close delivery location selector"
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex flex-col gap-4">
          {!showAddForm ? (
            <>
              <div className="flex flex-col gap-3">
                {deliveryAddresses.map((addr) => {
                  const isSelected = addr.id === selectedAddress.id;
                  return (
                    <div
                      key={addr.id}
                      className={`rounded-xl border p-4 transition-colors ${
                        isSelected
                          ? 'border-[#2563eb] bg-blue-50/70'
                          : 'border-border bg-surface hover:border-[#2563eb]/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            selectDeliveryAddress(addr.id);
                            setIsAddressModalOpen(false);
                          }}
                          className="flex-1 text-left"
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-body text-body-sm font-semibold text-text-primary">
                              {addr.recipientName}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-surface-container text-text-secondary font-label text-[11px] font-medium">
                              {addr.label}
                            </span>
                            {isSelected && (
                              <span className="px-2 py-0.5 rounded bg-[#2563eb] text-white font-label text-[11px] font-medium">
                                Active
                              </span>
                            )}
                          </div>
                          <p className="font-body text-body-sm text-text-secondary">
                            {addr.street}, {addr.city}, {addr.state} —{' '}
                            <strong className="text-text-primary tabular-nums">{addr.pinCode}</strong>
                          </p>
                          <p className="font-label text-label-sm text-text-secondary tabular-nums mt-0.5">
                            {addr.phone}
                          </p>
                        </button>
                        {deliveryAddresses.length > 1 && (
                          <button
                            type="button"
                            onClick={() => deleteDeliveryAddress(addr.id)}
                            aria-label={`Remove ${addr.label} address`}
                            className="p-1.5 text-text-secondary hover:text-error"
                          >
                            <span className="material-symbols-outlined text-[18px]">delete</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                className="w-full py-3 rounded-xl border-2 border-dashed border-[#2563eb]/40 hover:border-[#2563eb] bg-blue-50/40 text-[#1d4ed8] font-body text-body-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  add_location_alt
                </span>
                <span>Add New Delivery Address / PIN Code</span>
              </button>
            </>
          ) : (
            <form onSubmit={handleAddSubmit} className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Full Name / Shop Name"
                  className="bg-surface border border-border rounded-lg px-3 py-2.5 text-body-sm"
                />
                <input
                  type="text"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="Label (Home / Shop)"
                  className="bg-surface border border-border rounded-lg px-3 py-2.5 text-body-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 Mobile Number"
                  className="bg-surface border border-border rounded-lg px-3 py-2.5 text-body-sm tabular-nums"
                />
                <input
                  type="text"
                  required
                  maxLength={6}
                  pattern="[0-9]{6}"
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="6-Digit PIN (e.g. 400001)"
                  className="bg-surface border border-border rounded-lg px-3 py-2.5 text-body-sm tabular-nums"
                />
              </div>
              <input
                type="text"
                required
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="House / Shop No, Street & Landmark"
                className="bg-surface border border-border rounded-lg px-3 py-2.5 text-body-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  className="bg-surface border border-border rounded-lg px-3 py-2.5 text-body-sm"
                />
                <input
                  type="text"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="State"
                  className="bg-surface border border-border rounded-lg px-3 py-2.5 text-body-sm"
                />
              </div>
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 py-2.5 rounded-lg border border-border font-body text-body-sm font-medium"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-body text-body-sm font-semibold"
                >
                  Save &amp; Use Address
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
