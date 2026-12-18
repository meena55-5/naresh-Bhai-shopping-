import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { SmartImage } from '../components/SmartImage';
import { OrderRecord } from '../types';

export const OrdersPage: React.FC = () => {
  const {
    orders,
    payments,
    products,
    adminSettings,
    addToCart,
    requestOrderAction,
    saveDocumentToDrive,
    openTrackingForOrder,
    navigate,
    showToast,
  } = useMarketplace();
  const [selectedOrderId, setSelectedOrderId] = useState<string>(orders[0]?.id || '');

  const activeOrder: OrderRecord | undefined =
    orders.find((o) => o.id === selectedOrderId) || orders[0];

  const buildGstInvoiceText = (order: OrderRecord) =>
    [
      'NARESH BHAI FOOTWEAR MARKETPLACE - TAX INVOICE (GST)',
      `Invoice No: INV-2026-${order.orderNumber}`,
      `GSTIN: 27AABCN4482K1Z4`,
      `Order Number: ${order.orderNumber}`,
      `Buyer: ${order.buyerName} (${order.buyerPhone})`,
      `Shipping Address: ${order.shippingAddress}`,
      `Items: ${order.itemSummary}`,
      `Total Pairs: ${order.totalPairs}`,
      `Payment Method: ${order.paymentMethod} (${order.paymentStatus})`,
      `Total Amount (incl. ${adminSettings.gstRatePct ?? 12}% GST): INR ${order.totalAmount}`,
      `Courier: ${order.courierName} | Tracking: ${order.trackingNumber}`,
    ].join('\n');

  const handleDownloadGstInvoice = (order: OrderRecord) => {
    const content = buildGstInvoiceText(order);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `GST_Invoice_${order.orderNumber}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`GST Invoice downloaded for #${order.orderNumber}`);
  };

  const handleSaveInvoiceToDrive = async (order: OrderRecord) => {
    const content = buildGstInvoiceText(order);
    await saveDocumentToDrive(`GST_Invoice_${order.orderNumber}.txt`, content, 'text/plain');
  };

  const handleReorder = (order: OrderRecord) => {
    const matched =
      products.find((p) => order.itemSummary.toLowerCase().includes(p.name.toLowerCase())) ||
      products[0];
    addToCart(matched, { mode: order.orderMode });
    navigate('checkout');
  };

  const stepIndex = (status: OrderRecord['orderStatus']) => {
    if (status === 'Order Placed') return 1;
    if (status === 'Dispatched') return 2;
    if (status === 'In Transit') return 3;
    if (status === 'Delivered' || status === 'Return Requested') return 4;
    return 1;
  };

  return (
    <main className="flex-1 bg-surface-dim">
      <div className="max-w-7xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
        {/* Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-on-primary text-title-lg" aria-hidden="true">
                local_shipping
              </span>
            </div>
            <div>
              <h1 className="font-headline text-headline-sm text-text-primary">
                Orders, Payments &amp; All-India Delivery
              </h1>
              <p className="font-label text-label-sm text-text-secondary">
                Live Courier Tracking, Reorder, Returns &amp; Refunds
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

        {/* Active Order Tracking & Courier Integration */}
        {activeOrder && (
          <section className="bg-surface border border-border rounded-xl p-6 shadow-sm flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-4">
              <div>
                <span className="font-label text-label-sm text-primary font-medium">
                  Active Shipment · Courier: {activeOrder.courierName}
                </span>
                <h2 className="font-headline text-headline-sm text-text-primary tabular-nums">
                  Order #{activeOrder.orderNumber} · Tracking: {activeOrder.trackingNumber}
                </h2>
                <p className="font-body text-body-sm text-text-secondary">
                  All India Delivery to {activeOrder.shippingAddress} · Shipping: FREE
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-primary/10 text-primary-hover font-label text-label-sm font-medium">
                  {activeOrder.orderStatus}
                </span>
                <button
                  type="button"
                  onClick={() => openTrackingForOrder(activeOrder.orderNumber, activeOrder.trackingNumber)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-body text-body-sm font-medium transition-colors shadow-sm"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    local_shipping
                  </span>
                  <span>Track My Order</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadGstInvoice(activeOrder)}
                  className="px-4 py-2 rounded-lg border border-border bg-surface-container hover:bg-surface-dim font-body text-body-sm text-text-primary transition-colors"
                >
                  Download GST Invoice
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveInvoiceToDrive(activeOrder)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-on-primary font-body text-body-sm font-medium transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    add_to_drive
                  </span>
                  <span>Save to Drive</span>
                </button>
              </div>
            </div>

            {/* 4-Step Tracking Progress */}
            {(() => {
              const currentStep = stepIndex(activeOrder.orderStatus);
              return (
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div
                    className={`p-4 rounded-xl ${
                      currentStep === 1
                        ? 'bg-primary/10 border-2 border-primary'
                        : 'bg-surface-dim border border-primary'
                    }`}
                  >
                    <p className="font-label text-label-sm text-primary font-medium">
                      1. Order Placed
                    </p>
                    <p className="font-body text-body-sm text-text-primary font-medium">
                      {activeOrder.dateLabel}
                    </p>
                    <p className="font-label text-label-sm text-text-secondary">
                      {activeOrder.paymentMethod}
                    </p>
                  </div>
                  <div
                    className={`p-4 rounded-xl ${
                      currentStep === 2
                        ? 'bg-primary/10 border-2 border-primary'
                        : currentStep > 2
                        ? 'bg-surface-dim border border-primary'
                        : 'bg-surface border border-border'
                    }`}
                  >
                    <p className="font-label text-label-sm text-primary font-medium">
                      2. Dispatched
                    </p>
                    <p className="font-body text-body-sm text-text-primary font-medium">
                      {currentStep >= 2 ? '14 Dec, 06:40 PM' : 'Preparing Carton'}
                    </p>
                    <p className="font-label text-label-sm text-text-secondary">
                      Agra Hub Manifested
                    </p>
                  </div>
                  <div
                    className={`p-4 rounded-xl ${
                      currentStep === 3
                        ? 'bg-primary/10 border-2 border-primary'
                        : currentStep > 3
                        ? 'bg-surface-dim border border-primary'
                        : 'bg-surface border border-border'
                    }`}
                  >
                    <p className="font-label text-label-sm text-primary-hover font-medium">
                      3. In Transit
                    </p>
                    <p className="font-body text-body-sm text-text-primary font-medium">
                      {currentStep >= 3 ? '16 Dec, 08:20 AM' : 'Pending Hub Scan'}
                    </p>
                    <p className="font-label text-label-sm text-text-secondary">
                      Arrived Regional Sort Facility
                    </p>
                  </div>
                  <div
                    className={`p-4 rounded-xl ${
                      currentStep >= 4
                        ? 'bg-success/10 border-2 border-success'
                        : 'bg-surface border border-border'
                    }`}
                  >
                    <p className="font-label text-label-sm text-text-secondary">4. Delivered</p>
                    <p className="font-body text-body-sm text-text-primary font-medium">
                      {activeOrder.orderStatus === 'Delivered'
                        ? 'Delivered Verified'
                        : 'Expected 17 Dec'}
                    </p>
                    <p className="font-label text-label-sm text-text-secondary">
                      OTP Delivery Verification
                    </p>
                  </div>
                </div>
              );
            })()}
          </section>
        )}

        {/* Order History, Reorder, Return / Replacement / Cancellation */}
        <section className="bg-surface border border-border rounded-xl overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-border flex items-center justify-between">
            <h2 className="font-headline text-title-lg text-text-primary">
              Order History &amp; Return Management
            </h2>
            <span className="font-label text-label-sm text-text-secondary tabular-nums">
              {orders.length} Orders
            </span>
          </div>
          <div className="divide-y divide-border-subtle">
            {orders.map((order) => (
              <div
                key={order.id}
                className="p-6 flex flex-wrap items-center justify-between gap-4 hover:bg-surface-dim/60 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-16 h-12 rounded-lg overflow-hidden border border-border shrink-0 bg-surface-container">
                    <SmartImage
                      src={order.imageUrl}
                      alt={order.itemSummary}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => setSelectedOrderId(order.id)}
                      className="text-left font-title text-body-md font-semibold text-text-primary hover:text-primary"
                    >
                      Order #{order.orderNumber} · {order.itemSummary}
                    </button>
                    <p className="font-body text-body-sm text-text-secondary">
                      {order.dateLabel} · Courier: {order.courierName} · ₹
                      {order.totalAmount.toLocaleString('en-IN')} ({order.paymentMethod})
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-full font-label text-label-sm font-medium ${
                      order.orderStatus === 'Delivered'
                        ? 'bg-emerald-50 text-emerald-700'
                        : order.orderStatus === 'Refunded'
                        ? 'bg-blue-50 text-[#1d4ed8]'
                        : order.orderStatus === 'Cancelled'
                        ? 'bg-red-50 text-red-700'
                        : 'bg-primary/10 text-primary-hover'
                    }`}
                  >
                    {order.orderStatus}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOrderId(order.id);
                      openTrackingForOrder(order.orderNumber, order.trackingNumber);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-primary/30 bg-primary/5 text-primary hover:bg-primary/10 font-body text-body-sm font-medium transition-colors"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      local_shipping
                    </span>
                    <span>Track My Order</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReorder(order)}
                    className="px-3.5 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-on-primary font-body text-body-sm font-medium"
                  >
                    Reorder
                  </button>
                  {order.orderStatus === 'Delivered' && (
                    <button
                      type="button"
                      onClick={() => requestOrderAction(order.id, 'Return Requested')}
                      className="px-3.5 py-1.5 rounded-lg border border-border bg-surface-container hover:bg-surface-dim font-body text-body-sm text-text-primary"
                    >
                      Return / Replace
                    </button>
                  )}
                  {order.orderStatus === 'Order Placed' && (
                    <button
                      type="button"
                      onClick={() => requestOrderAction(order.id, 'Cancelled')}
                      className="px-3.5 py-1.5 rounded-lg border border-error text-error hover:bg-error/10 font-body text-body-sm"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Payment History & Refund Ledger */}
        <section className="bg-surface border border-border rounded-xl overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-border">
            <h2 className="font-headline text-title-lg text-text-primary">
              Payment History &amp; Refund Management
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-dim border-b border-border">
                <tr>
                  <th className="px-6 py-3 font-label text-label-sm text-text-secondary">
                    Transaction ID
                  </th>
                  <th className="px-6 py-3 font-label text-label-sm text-text-secondary">Date</th>
                  <th className="px-6 py-3 font-label text-label-sm text-text-secondary">
                    Payment Method
                  </th>
                  <th className="px-6 py-3 font-label text-label-sm text-text-secondary">Amount</th>
                  <th className="px-6 py-3 font-label text-label-sm text-text-secondary">
                    Payment Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle font-body text-body-sm">
                {payments.map((txn) => (
                  <tr key={txn.id}>
                    <td className="px-6 py-3.5 tabular-nums font-medium">{txn.txnId}</td>
                    <td className="px-6 py-3.5 text-text-secondary tabular-nums">{txn.date}</td>
                    <td className="px-6 py-3.5">{txn.method}</td>
                    <td className="px-6 py-3.5 tabular-nums font-medium">
                      ₹{txn.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                          txn.status === 'Refunded'
                            ? 'bg-primary/10 text-primary-hover'
                            : txn.status === 'Pending COD'
                            ? 'bg-accent text-neutral'
                            : 'bg-success/15 text-text-primary'
                        }`}
                      >
                        {txn.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
};
