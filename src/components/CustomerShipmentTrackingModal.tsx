import React, { useMemo } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';

export const CustomerShipmentTrackingModal: React.FC = () => {
  const {
    isTrackingModalOpen,
    setIsTrackingModalOpen,
    activeTrackingAwb,
    shipments,
    trackingEvents,
    orders,
    showToast,
  } = useMarketplace();

  const matchedShipment = useMemo(() => {
    if (!activeTrackingAwb) return shipments[0];
    return (
      shipments.find(
        (s) => s.awbNumber === activeTrackingAwb || s.orderNumber === activeTrackingAwb
      ) || shipments[0]
    );
  }, [activeTrackingAwb, shipments]);

  const matchedEvents = useMemo(() => {
    if (!matchedShipment) return [];
    const evts = trackingEvents.filter(
      (e) =>
        e.awbNumber === matchedShipment.awbNumber ||
        e.shipmentId === matchedShipment.id ||
        e.orderNumber === matchedShipment.orderNumber
    );
    if (evts.length > 0) {
      return evts;
    }
    // Fallback baseline checkpoints if no custom checkpoints exist yet
    return [
      {
        id: 'trk-auto-1',
        shipmentId: matchedShipment.id,
        awbNumber: matchedShipment.awbNumber,
        orderNumber: matchedShipment.orderNumber,
        status: matchedShipment.status,
        activity: `Consignment is ${matchedShipment.status} via ${matchedShipment.courierName}`,
        location: matchedShipment.currentLocation || 'Origin Hub',
        timestampLabel: matchedShipment.createdAtLabel || 'Recent',
        timestampMs: matchedShipment.createdAtMs || Date.now(),
      },
    ];
  }, [matchedShipment, trackingEvents]);

  const matchedOrder = useMemo(() => {
    if (!matchedShipment) return undefined;
    return orders.find((o) => o.orderNumber === matchedShipment.orderNumber);
  }, [matchedShipment, orders]);

  if (!isTrackingModalOpen || !matchedShipment) return null;

  const handleCopyAwb = () => {
    navigator.clipboard?.writeText(matchedShipment.awbNumber);
    showToast(`AWB ${matchedShipment.awbNumber} copied to clipboard!`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Delivered':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Out for Delivery':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'In Transit':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Picked Up':
      case 'Pickup Scheduled':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'RTO Initiated':
      case 'RTO Delivered':
      case 'Cancelled':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={() => setIsTrackingModalOpen(false)}
    >
      <div
        className="w-full max-w-2xl bg-surface border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#1e3a8a] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]">local_shipping</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-label text-[11px] uppercase tracking-wider text-white/80">
                  Live Consignment Tracking
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full border text-[11px] font-bold ${getStatusColor(
                    matchedShipment.status
                  )}`}
                >
                  {matchedShipment.status}
                </span>
              </div>
              <h2 className="font-headline text-[18px] font-bold">
                {matchedShipment.courierName}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsTrackingModalOpen(false)}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Consignment Overview Banner */}
        <div className="bg-blue-50/70 border-b border-blue-100 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-label text-[11px] text-text-secondary">AWB Consignment Number</p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="font-headline text-[17px] font-extrabold text-[#1d4ed8] tracking-wider tabular-nums">
                {matchedShipment.awbNumber}
              </span>
              <button
                type="button"
                onClick={handleCopyAwb}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-blue-200 text-blue-700 text-[11px] font-medium hover:bg-blue-50"
              >
                <span className="material-symbols-outlined text-[13px]">content_copy</span>
                <span>Copy</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div>
              <p className="font-label text-[11px] text-text-secondary">Linked Order</p>
              <p className="font-headline text-[14px] font-bold text-text-primary tabular-nums">
                #{matchedShipment.orderNumber}
              </p>
            </div>
            <div>
              <p className="font-label text-[11px] text-text-secondary">Expected Delivery</p>
              <p className="font-headline text-[14px] font-bold text-emerald-700">
                {matchedShipment.estimatedDelivery || 'In 2-3 Days'}
              </p>
            </div>
          </div>
        </div>

        {/* Body content with route details & timeline */}
        <div className="p-5 flex flex-col gap-6 overflow-y-auto">
          {/* Route Card */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-surface-dim border border-border-subtle text-[13px]">
            <div>
              <div className="flex items-center gap-1.5 text-text-secondary font-medium mb-1">
                <span className="material-symbols-outlined text-[16px] text-amber-600">
                  storefront
                </span>
                <span>Shipped From (Seller Warehouse)</span>
              </div>
              <p className="font-body font-semibold text-text-primary">
                {matchedShipment.sellerName}
              </p>
              <p className="font-body text-text-secondary text-[12px] line-clamp-2">
                Origin Logistics Centre
              </p>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-text-secondary font-medium mb-1">
                <span className="material-symbols-outlined text-[16px] text-blue-600">
                  location_on
                </span>
                <span>Destination (Delivery Address)</span>
              </div>
              <p className="font-body font-semibold text-text-primary">
                {matchedShipment.buyerName} ({matchedShipment.pinCode})
              </p>
              <p className="font-body text-text-secondary text-[12px] line-clamp-2">
                {matchedShipment.deliveryAddress}
              </p>
            </div>
          </div>

          {/* Package Specs Badge */}
          <div className="flex flex-wrap items-center gap-2 font-label text-[12px]">
            <span className="px-3 py-1 rounded-lg bg-surface-container border border-border-subtle text-text-secondary">
              Weight: <strong>{matchedShipment.weightKg} kg</strong>
            </span>
            <span className="px-3 py-1 rounded-lg bg-surface-container border border-border-subtle text-text-secondary">
              Dimensions: <strong>{matchedShipment.dimensions}</strong>
            </span>
            <span className="px-3 py-1 rounded-lg bg-surface-container border border-border-subtle text-text-secondary">
              Payment:{' '}
              <strong className={matchedShipment.paymentMode === 'COD' ? 'text-amber-700' : 'text-blue-700'}>
                {matchedShipment.paymentMode}{' '}
                {matchedShipment.codAmount > 0 && `(₹${matchedShipment.codAmount.toLocaleString('en-IN')})`}
              </strong>
            </span>
            {matchedOrder && (
              <span className="px-3 py-1 rounded-lg bg-surface-container border border-border-subtle text-text-secondary">
                Item: <strong>{matchedOrder.itemSummary}</strong>
              </span>
            )}
          </div>

          {/* Real Shipment Timeline Scans */}
          <div>
            <h3 className="font-headline text-[15px] font-bold text-text-primary mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px] text-[#2563eb]">
                timeline
              </span>
              <span>Consignment Checkpoints &amp; Scan History</span>
            </h3>

            <div className="relative pl-6 flex flex-col gap-5 border-l-2 border-blue-200 ml-3">
              {matchedEvents.map((evt, idx) => {
                const isLatest = idx === 0;
                return (
                  <div key={evt.id || idx} className="relative group">
                    {/* Checkpoint Dot */}
                    <div
                      className={`absolute -left-[31px] top-0.5 w-4 h-4 rounded-full border-2 border-white flex items-center justify-center ${
                        isLatest
                          ? 'bg-[#2563eb] ring-4 ring-blue-100'
                          : 'bg-emerald-500'
                      }`}
                    />

                    <div className="flex flex-col gap-0.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-headline text-[14px] font-bold text-text-primary flex items-center gap-1.5">
                          <span>{evt.status}</span>
                          {isLatest && (
                            <span className="px-1.5 py-0.2 rounded bg-blue-100 text-blue-800 text-[10px] font-extrabold uppercase">
                              Current
                            </span>
                          )}
                        </span>
                        <span className="font-label text-[11px] text-text-secondary tabular-nums">
                          {evt.timestampLabel}
                        </span>
                      </div>

                      <p className="font-body text-[13px] text-text-primary font-medium">
                        {evt.activity}
                      </p>

                      <div className="flex items-center gap-1 text-[12px] text-text-secondary mt-0.5">
                        <span className="material-symbols-outlined text-[14px]">near_me</span>
                        <span>{evt.location}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-surface-dim border-t border-border p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="font-body text-[12px] text-text-secondary">
            Need urgent courier assistance? Call Naresh Bhai Logistics at 1800-419-7890.
          </p>
          <div className="flex items-center gap-2">
            {matchedShipment.trackingUrl && (
              <a
                href={matchedShipment.trackingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-surface border border-border text-text-primary font-label text-[13px] font-semibold hover:bg-surface-dim flex items-center gap-1"
              >
                <span>Track on Carrier Website</span>
                <span className="material-symbols-outlined text-[16px]">open_in_new</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => setIsTrackingModalOpen(false)}
              className="px-5 py-2 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-label text-[13px] font-semibold transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
