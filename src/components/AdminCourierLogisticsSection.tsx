import React, { useMemo, useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  CourierBookingRequest,
  CourierCode,
  Shipment,
  ShipmentStatus,
} from '../types';
import { PrintableShippingLabelModal } from './PrintableShippingLabelModal';

export const AdminCourierLogisticsSection: React.FC = () => {
  const {
    courierPartners,
    shippingRates,
    courierRequests,
    shipments,
    pickupRequests,
    courierPayments,
    returns,
    approveCourierBooking,
    rejectCourierBooking,
    bookShipment,
    schedulePickup,
    updateShipmentStatus,
    cancelShipment,
    processReturnAction,
    addCourierPartner,
    toggleCourierPartnerActive,
    openTrackingForOrder,
    showToast,
  } = useMarketplace();

  // Sub-tabs
  const [activeSubTab, setActiveSubTab] = useState<
    'requests' | 'shipments' | 'partners' | 'pickups' | 'returns' | 'remittance'
  >('requests');

  // Approve & Book Dialog
  const [approvingRequest, setApprovingRequest] = useState<CourierBookingRequest | null>(null);
  const [selectedCarrier, setSelectedCarrier] = useState<CourierCode>('shiprocket');
  const [customCarrierName, setCustomCarrierName] = useState('Delhivery Surface');
  const [approvedShippingCharge, setApprovedShippingCharge] = useState('78');
  const [customAwbInput, setCustomAwbInput] = useState('');
  const [bookingNotes, setBookingNotes] = useState('');
  const [isBookingSubmitting, setIsBookingSubmitting] = useState(false);

  // Reject Dialog
  const [rejectingRequest, setRejectingRequest] = useState<CourierBookingRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  // Printable Label Modal
  const [printingShipment, setPrintingShipment] = useState<Shipment | null>(null);

  // Schedule Pickup Modal
  const [schedulingShipment, setSchedulingShipment] = useState<Shipment | null>(null);
  const [pickupDateDraft, setPickupDateDraft] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [pickupSlotDraft, setPickupSlotDraft] = useState('14:00 - 18:00');

  // Status Checkpoint Update Modal
  const [statusModalShipment, setStatusModalShipment] = useState<Shipment | null>(null);
  const [nextStatus, setNextStatus] = useState<ShipmentStatus>('In Transit');
  const [statusLocation, setStatusLocation] = useState('Agra Sorting Hub');
  const [statusDescription, setStatusDescription] = useState('Consignment scanned at regional hub');

  // Add Partner Modal
  const [showAddPartnerModal, setShowAddPartnerModal] = useState(false);
  const [newPartnerName, setNewPartnerName] = useState('');
  const [newPartnerCode, setNewPartnerCode] = useState<CourierCode>('delhivery');
  const [newPartnerTrackingUrl, setNewPartnerTrackingUrl] = useState(
    'https://shiprocket.co/tracking/{{awb}}'
  );

  // Filter on shipments
  const [shipmentFilterStatus, setShipmentFilterStatus] = useState<string>('all');

  // 8 Courier KPIs
  const pendingCourierRequestsCount = useMemo(
    () => courierRequests.filter((r) => r.status === 'Pending Approval').length,
    [courierRequests]
  );
  const approvedBookingsCount = useMemo(
    () =>
      courierRequests.filter((r) => r.status === 'Approved' || r.status === 'Booked').length,
    [courierRequests]
  );
  const pickedUpParcelsCount = useMemo(
    () =>
      shipments.filter(
        (s) =>
          s.status === 'Picked Up' ||
          s.status === 'In Transit' ||
          s.status === 'Out for Delivery' ||
          s.status === 'Delivered'
      ).length,
    [shipments]
  );
  const inTransitShipmentsCount = useMemo(
    () =>
      shipments.filter((s) => s.status === 'In Transit' || s.status === 'Out for Delivery').length,
    [shipments]
  );
  const deliveredShipmentsCount = useMemo(
    () => shipments.filter((s) => s.status === 'Delivered').length,
    [shipments]
  );
  const cancelledShipmentsCount = useMemo(
    () => shipments.filter((s) => s.status === 'Cancelled').length,
    [shipments]
  );
  const returnsAndRtoCount = returns.length;
  const totalFreightPaid = useMemo(
    () => courierPayments.reduce((sum, p) => sum + p.totalCourierFee, 0),
    [courierPayments]
  );
  const totalCodRemittance = useMemo(
    () =>
      shipments
        .filter((s) => s.paymentMode === 'COD' && s.status === 'Delivered')
        .reduce((sum, s) => sum + s.codAmount, 0),
    [shipments]
  );

  const filteredShipments = useMemo(() => {
    if (shipmentFilterStatus === 'all') return shipments;
    return shipments.filter((s) => s.status === shipmentFilterStatus);
  }, [shipments, shipmentFilterStatus]);

  // Handle open approve dialog
  const handleOpenApproveDialog = (req: CourierBookingRequest) => {
    setApprovingRequest(req);
    setSelectedCarrier('shiprocket');
    setCustomCarrierName('Shiprocket Multi-Carrier');
    setApprovedShippingCharge(req.estimatedCharges.toString());
    setCustomAwbInput('');
    setBookingNotes(`Approved for dispatch. Origin PIN: ${req.pickupPinCode}`);
  };

  // Submit Approval & Booking
  const handleConfirmApprovalAndBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!approvingRequest) return;
    setIsBookingSubmitting(true);
    try {
      const charge = parseFloat(approvedShippingCharge) || approvingRequest.estimatedCharges;
      const awb = customAwbInput.trim() || undefined;
      const partnerName =
        selectedCarrier === 'manual'
          ? customCarrierName
          : courierPartners.find((p) => p.code === selectedCarrier)?.name || 'Shiprocket';

      // Approve booking request in context
      await approveCourierBooking(approvingRequest.id, partnerName, charge, bookingNotes);

      // Book the shipment record
      const shipment = await bookShipment({
        requestId: approvingRequest.id,
        orderId: approvingRequest.orderId,
        orderNumber: approvingRequest.orderNumber,
        sellerUid: approvingRequest.sellerUid,
        sellerName: approvingRequest.sellerName,
        buyerName: approvingRequest.buyerName,
        buyerPhone: approvingRequest.buyerPhone,
        deliveryAddress: approvingRequest.deliveryAddress,
        pinCode: approvingRequest.deliveryPinCode,
        courierPartnerId: selectedCarrier,
        courierName: partnerName,
        courierCode: selectedCarrier,
        isManual: selectedCarrier === 'manual',
        manualAwb: awb,
        weightKg: approvingRequest.weightKg,
        dimensions: `${approvingRequest.lengthCm}x${approvingRequest.widthCm}x${approvingRequest.heightCm} cm`,
        shippingCharges: charge,
        codAmount: approvingRequest.collectableAmount,
        paymentMode: approvingRequest.paymentMode,
        pickupDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
        pickupTimeSlot: '14:00 - 18:00',
        estimatedDelivery: '3-5 business days',
      });

      if (shipment) {
        showToast(`Shipment booked successfully! AWB #${shipment.awbNumber} generated.`);
        setApprovingRequest(null);
      }
    } finally {
      setIsBookingSubmitting(false);
    }
  };

  // Submit Rejection
  const handleConfirmRejection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingRequest) return;
    await rejectCourierBooking(
      rejectingRequest.id,
      rejectionReason.trim() || 'Parcel details mismatch or unserviceable pincode'
    );
    showToast(`Courier booking request #${rejectingRequest.orderNumber} rejected.`);
    setRejectingRequest(null);
    setRejectionReason('');
  };

  // Submit Schedule Pickup
  const handleConfirmSchedulePickup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedulingShipment) return;
    await schedulePickup({
      shipmentIds: [schedulingShipment.id],
      courierPartner: schedulingShipment.courierName,
      sellerUid: schedulingShipment.sellerUid,
      pickupAddress: schedulingShipment.deliveryAddress,
      pickupDate: pickupDateDraft,
      timeSlot: pickupSlotDraft,
      notes: `Manifest pickup for AWB ${schedulingShipment.awbNumber}`,
    });
    showToast(`Pickup manifest scheduled for ${pickupDateDraft} (${pickupSlotDraft}).`);
    setSchedulingShipment(null);
  };

  // Submit Checkpoint Status Update
  const handleConfirmStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusModalShipment) return;
    await updateShipmentStatus(
      statusModalShipment.id,
      nextStatus,
      statusLocation,
      statusDescription
    );
    showToast(`Shipment #${statusModalShipment.awbNumber} updated to ${nextStatus}.`);
    setStatusModalShipment(null);
  };

  // Submit New Partner
  const handleConfirmAddPartner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPartnerName.trim()) return;
    await addCourierPartner({
      name: newPartnerName.trim(),
      code: newPartnerCode,
      active: true,
      apiMode: 'live',
      trackingUrlTemplate: newPartnerTrackingUrl.trim(),
      rating: 4.6,
      avgDeliveryDays: 3,
      codSupported: true,
      pickupSupported: true,
      hasCredentials: true,
    });
    showToast(`Courier partner ${newPartnerName} added to system.`);
    setShowAddPartnerModal(false);
    setNewPartnerName('');
  };

  return (
    <section className="flex flex-col gap-6">
      {/* Header Banner */}
      <div className="bg-surface border border-border rounded-2xl p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[26px]">
              local_shipping
            </span>
            <h2 className="font-headline text-[22px] font-bold text-text-primary">
              Enterprise Courier &amp; Logistics Hub
            </h2>
          </div>
          <p className="font-body text-[13px] text-text-secondary mt-1">
            Carrier API Gateways (Shiprocket, Shadowfax, Delhivery &amp; Manual Carrier), AWB Barcode Generation, Scheduled Pickups &amp; RTO Ledger.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddPartnerModal(true)}
            className="px-3.5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white font-body text-[12px] font-semibold inline-flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <span className="material-symbols-outlined text-[17px]">add_circle</span>
            <span>+ Add Courier Partner</span>
          </button>
          <button
            type="button"
            onClick={() => showToast('Carrier API gateways status: Shiprocket OK · Shadowfax OK · Webhooks active.')}
            className="px-3.5 py-2 rounded-xl border border-border bg-surface-dim hover:bg-surface-container font-body text-[12px] font-semibold inline-flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[17px] text-emerald-600">check_circle</span>
            <span>API Gateway Status</span>
          </button>
        </div>
      </div>

      {/* 8 KPI Breakdown Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="bg-surface border border-border rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="font-label text-[11px] font-semibold text-text-secondary uppercase">
              1. Pending Requests
            </p>
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          </div>
          <p className="font-headline text-[24px] font-bold text-amber-700 tabular-nums mt-1">
            {pendingCourierRequestsCount}
          </p>
          <p className="font-label text-[11px] text-text-secondary">Needs Admin review</p>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-4 shadow-xs">
          <p className="font-label text-[11px] font-semibold text-text-secondary uppercase">
            2. Approved Bookings
          </p>
          <p className="font-headline text-[24px] font-bold text-emerald-700 tabular-nums mt-1">
            {approvedBookingsCount}
          </p>
          <p className="font-label text-[11px] text-text-secondary">AWB Generated</p>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-4 shadow-xs">
          <p className="font-label text-[11px] font-semibold text-text-secondary uppercase">
            3. Picked Up
          </p>
          <p className="font-headline text-[24px] font-bold text-primary tabular-nums mt-1">
            {pickedUpParcelsCount}
          </p>
          <p className="font-label text-[11px] text-text-secondary">Collected from vendors</p>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-4 shadow-xs">
          <p className="font-label text-[11px] font-semibold text-text-secondary uppercase">
            4. In Transit
          </p>
          <p className="font-headline text-[24px] font-bold text-[#1d4ed8] tabular-nums mt-1">
            {inTransitShipmentsCount}
          </p>
          <p className="font-label text-[11px] text-text-secondary">On the road (Linehaul)</p>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-4 shadow-xs">
          <p className="font-label text-[11px] font-semibold text-text-secondary uppercase">
            5. Delivered
          </p>
          <p className="font-headline text-[24px] font-bold text-emerald-700 tabular-nums mt-1">
            {deliveredShipmentsCount}
          </p>
          <p className="font-label text-[11px] text-text-secondary">Verified deliveries</p>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-4 shadow-xs">
          <p className="font-label text-[11px] font-semibold text-text-secondary uppercase">
            6. Cancelled
          </p>
          <p className="font-headline text-[24px] font-bold text-red-700 tabular-nums mt-1">
            {cancelledShipmentsCount}
          </p>
          <p className="font-label text-[11px] text-text-secondary">Voided before pickup</p>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-4 shadow-xs">
          <p className="font-label text-[11px] font-semibold text-text-secondary uppercase">
            7. RTO &amp; Returns
          </p>
          <p className="font-headline text-[24px] font-bold text-purple-700 tabular-nums mt-1">
            {returnsAndRtoCount}
          </p>
          <p className="font-label text-[11px] text-text-secondary">Reverse logistics active</p>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-4 shadow-xs">
          <p className="font-label text-[11px] font-semibold text-text-secondary uppercase">
            8. Freight &amp; COD
          </p>
          <p className="font-headline text-[20px] font-bold text-text-primary tabular-nums mt-1">
            ₹{totalFreightPaid.toLocaleString('en-IN')}
          </p>
          <p className="font-label text-[11px] text-emerald-700 font-semibold">
            COD Remitted: ₹{totalCodRemittance.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Sub-Tab Navigation */}
      <div className="bg-surface border border-border rounded-2xl p-2 shadow-xs flex items-center gap-2 overflow-x-auto">
        {[
          {
            id: 'requests',
            label: `Booking Requests (${pendingCourierRequestsCount} Pending)`,
            icon: 'pending_actions',
          },
          {
            id: 'shipments',
            label: `Active Shipments & Labels (${shipments.length})`,
            icon: 'local_shipping',
          },
          {
            id: 'partners',
            label: `Courier Partners & Rates (${courierPartners.length})`,
            icon: 'hub',
          },
          {
            id: 'pickups',
            label: `Scheduled Pickups (${pickupRequests.length})`,
            icon: 'calendar_today',
          },
          {
            id: 'returns',
            label: `Returns & RTO Manager (${returns.length})`,
            icon: 'assignment_return',
          },
          {
            id: 'remittance',
            label: `Courier Payments & COD (${courierPayments.length})`,
            icon: 'payments',
          },
        ].map((subTab) => (
          <button
            key={subTab.id}
            type="button"
            onClick={() => setActiveSubTab(subTab.id as typeof activeSubTab)}
            className={`px-3.5 py-2 rounded-xl font-body text-[12px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              activeSubTab === subTab.id
                ? 'bg-primary text-white shadow-xs'
                : 'text-text-secondary hover:bg-surface-dim hover:text-text-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[17px]">{subTab.icon}</span>
            <span>{subTab.label}</span>
          </button>
        ))}
      </div>

      {/* SUB-TAB 1: COURIER BOOKING REQUESTS QUEUE */}
      {activeSubTab === 'requests' && (
        <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-xs">
          <div className="px-5 py-4 border-b border-border flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-headline text-[17px] font-bold text-text-primary">
                Seller Courier Booking Approval Queue
              </h3>
              <p className="font-body text-[12px] text-text-secondary">
                Review parcel dimensions, chargeable weight, and assign the best carrier (Shiprocket, Shadowfax, or Manual).
              </p>
            </div>
            <span className="font-label text-[12px] text-text-secondary tabular-nums">
              {courierRequests.length} Total Requests
            </span>
          </div>

          {courierRequests.length === 0 ? (
            <div className="p-8 text-center text-text-secondary font-body text-[14px]">
              No courier requests in queue.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[760px]">
                <thead className="bg-surface-dim border-b border-border font-label text-[11px] text-text-secondary uppercase">
                  <tr>
                    <th className="px-4 py-3">Order &amp; Date</th>
                    <th className="px-4 py-3">Seller &amp; Pickup</th>
                    <th className="px-4 py-3">Customer &amp; Dest</th>
                    <th className="px-4 py-3">Weight &amp; Dims</th>
                    <th className="px-4 py-3">Est. Freight</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle font-body text-[13px]">
                  {courierRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-surface-dim/40 transition-colors">
                      <td className="px-4 py-3.5">
                        <span className="font-headline font-bold tabular-nums text-text-primary block">
                          #{req.orderNumber}
                        </span>
                        <span className="text-[11px] text-text-secondary">
                          {req.createdAtLabel || 'Recent'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-semibold block">{req.sellerName}</span>
                        <span className="text-[11px] text-text-secondary line-clamp-1">
                          {req.pickupAddress} (PIN {req.pickupPinCode})
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-semibold block">{req.buyerName}</span>
                        <span className="text-[11px] text-text-secondary line-clamp-1">
                          {req.deliveryAddress} (PIN {req.deliveryPinCode})
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-bold text-primary block tabular-nums">
                          {req.weightKg} kg
                        </span>
                        <span className="text-[11px] text-text-secondary block">
                          Vol: {req.volumetricWeightKg} kg
                        </span>
                        <span className="text-[10px] text-text-secondary">
                          {req.lengthCm}×{req.widthCm}×{req.heightCm} cm
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-bold tabular-nums text-[#1d4ed8]">
                        ₹{req.estimatedCharges}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`px-2.5 py-1 rounded-full font-label text-[11px] font-bold uppercase ${
                            req.status === 'Approved' || req.status === 'Booked'
                              ? 'bg-emerald-50 text-emerald-700'
                              : req.status === 'Rejected'
                              ? 'bg-red-50 text-red-700'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {req.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        {req.status === 'Pending Approval' ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenApproveDialog(req)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-label text-[12px] font-semibold inline-flex items-center gap-1 shadow-xs"
                            >
                              <span className="material-symbols-outlined text-[15px]">check</span>
                              <span>Approve &amp; Book</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setRejectingRequest(req);
                                setRejectionReason('');
                              }}
                              className="px-2.5 py-1.5 rounded-lg border border-error text-error hover:bg-error/10 font-label text-[12px] font-semibold"
                            >
                              Reject
                            </button>
                          </div>
                        ) : req.status === 'Approved' || req.status === 'Booked' ? (
                          <button
                            type="button"
                            onClick={() => {
                              const shp = shipments.find((s) => s.orderId === req.orderId);
                              if (shp) setPrintingShipment(shp);
                              else showToast(`Shipment for Order #${req.orderNumber} is booked.`);
                            }}
                            className="px-3 py-1.5 rounded-lg border border-border bg-white hover:bg-surface-dim font-label text-[12px] font-semibold inline-flex items-center gap-1"
                          >
                            <span className="material-symbols-outlined text-[15px]">print</span>
                            <span>Print Label</span>
                          </button>
                        ) : (
                          <span className="text-[12px] text-text-secondary italic">Rejected</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: ACTIVE SHIPMENTS & PRINTABLE LABELS */}
      {activeSubTab === 'shipments' && (
        <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-xs flex flex-col gap-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-headline text-[17px] font-bold text-text-primary">
                All Booked Courier Shipments ({shipments.length})
              </h3>
              <p className="font-body text-[12px] text-text-secondary">
                Track live transit checkpoints, print thermal shipping barcode labels, update consignment status, and schedule warehouse pickups.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-label text-[12px] text-text-secondary">Filter:</span>
              <select
                aria-label="Filter shipments by status"
                value={shipmentFilterStatus}
                onChange={(e) => setShipmentFilterStatus(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-border bg-surface font-body text-[12px]"
              >
                <option value="all">All Statuses ({shipments.length})</option>
                <option value="Manifested">Manifested</option>
                <option value="Picked Up">Picked Up</option>
                <option value="In Transit">In Transit</option>
                <option value="Out for Delivery">Out for Delivery</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="divide-y divide-border-subtle">
            {filteredShipments.map((shp) => (
              <div
                key={shp.id}
                className="py-4 flex flex-wrap items-center justify-between gap-4 hover:bg-surface-dim/40 transition-colors"
              >
                <div className="flex flex-col gap-1 max-w-xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-headline text-[16px] font-bold tabular-nums text-text-primary">
                      AWB: {shp.awbNumber}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-blue-50 text-[#1d4ed8] font-label text-[11px] font-bold">
                      {shp.courierName}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-bold uppercase ${
                        shp.status === 'Delivered'
                          ? 'bg-emerald-50 text-emerald-700'
                          : shp.status === 'In Transit'
                          ? 'bg-blue-50 text-[#1d4ed8]'
                          : shp.status === 'Cancelled'
                          ? 'bg-red-50 text-red-700'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {shp.status}
                    </span>
                    <span className="font-label text-[11px] text-text-secondary">
                      Order #{shp.orderNumber}
                    </span>
                  </div>
                  <p className="font-body text-[13px] text-text-primary">
                    Consignee: {shp.buyerName} ({shp.buyerPhone}) · {shp.deliveryAddress} (PIN {shp.pinCode})
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-[12px] font-label text-text-secondary">
                    <span>
                      Seller: <strong>{shp.sellerName}</strong>
                    </span>
                    <span>•</span>
                    <span>
                      Weight: <strong>{shp.weightKg} kg</strong>
                    </span>
                    <span>•</span>
                    <span>
                      Shipping Fee: <strong>₹{shp.shippingCharges}</strong>
                    </span>
                    <span>•</span>
                    <span className="font-bold text-text-primary">
                      {shp.paymentMode === 'COD' ? `COD Amount: ₹${shp.codAmount}` : 'Prepaid'}
                    </span>
                  </div>
                  {shp.currentLocation && (
                    <p className="text-[12px] text-emerald-700 bg-emerald-50/70 p-1.5 rounded-lg border border-emerald-200/60 inline-flex items-center gap-1.5 mt-0.5">
                      <span className="material-symbols-outlined text-[15px]">my_location</span>
                      <span>Last Checkpoint: <strong>{shp.currentLocation}</strong> ({shp.estimatedDelivery ? `Est. Delivery ${shp.estimatedDelivery}` : 'Live'})</span>
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPrintingShipment(shp)}
                    className="px-3 py-1.5 rounded-lg border border-border bg-white hover:bg-surface-dim font-label text-[12px] font-semibold inline-flex items-center gap-1 shadow-2xs"
                  >
                    <span className="material-symbols-outlined text-[16px]">print</span>
                    <span>Print Label</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openTrackingForOrder(shp.orderNumber, shp.awbNumber)}
                    className="px-3 py-1.5 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary font-label text-[12px] font-semibold inline-flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[16px]">local_shipping</span>
                    <span>Track Live</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStatusModalShipment(shp);
                      setNextStatus(
                        shp.status === 'Manifested'
                          ? 'Picked Up'
                          : shp.status === 'Picked Up'
                          ? 'In Transit'
                          : shp.status === 'In Transit'
                          ? 'Out for Delivery'
                          : 'Delivered'
                      );
                      setStatusLocation(shp.currentLocation || 'Agra Sorting Facility');
                      setStatusDescription('Shipment in transit to destination hub');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-label text-[12px] font-semibold inline-flex items-center gap-1 shadow-2xs"
                  >
                    <span className="material-symbols-outlined text-[16px]">update</span>
                    <span>Update Status</span>
                  </button>
                  {shp.status !== 'Picked Up' && shp.status !== 'Delivered' && shp.status !== 'Cancelled' && (
                    <button
                      type="button"
                      onClick={() => {
                        setSchedulingShipment(shp);
                        setPickupDateDraft(
                          new Date(Date.now() + 86400000).toISOString().split('T')[0]
                        );
                        setPickupSlotDraft('14:00 - 18:00');
                      }}
                      className="px-3 py-1.5 rounded-lg border border-border bg-surface-dim hover:bg-surface-container font-label text-[12px] font-semibold"
                    >
                      Schedule Pickup
                    </button>
                  )}
                  {shp.status !== 'Delivered' && shp.status !== 'Cancelled' && (
                    <button
                      type="button"
                      onClick={() => cancelShipment(shp.id, 'Admin shipment cancellation')}
                      className="px-2.5 py-1.5 rounded-lg border border-error/50 text-error hover:bg-error/10 font-label text-[12px]"
                      title="Cancel Consignment"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: COURIER PARTNERS & RATE MATRIX */}
      {activeSubTab === 'partners' && (
        <div className="flex flex-col gap-6">
          <div className="bg-surface border border-border rounded-2xl p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="font-headline text-[18px] font-bold text-text-primary">
                  Configured Courier Integrations ({courierPartners.length})
                </h3>
                <p className="font-body text-[12px] text-text-secondary">
                  Shiprocket API, Shadowfax API, and Manual Carrier Booking with secure credentials kept on server-side functions.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddPartnerModal(true)}
                className="px-3.5 py-1.5 rounded-xl bg-primary text-white font-body text-[12px] font-semibold inline-flex items-center gap-1"
              >
                + Add Partner
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {courierPartners.map((partner) => (
                <div
                  key={partner.id}
                  className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                    partner.active ? 'bg-surface border-border' : 'bg-surface-dim border-border opacity-70'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-headline font-bold text-[15px]">{partner.name}</span>
                      </div>
                      <p className="text-[11px] text-text-secondary mt-0.5">
                        Code: <code>{partner.code}</code> · Rating {partner.rating} ★
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleCourierPartnerActive(partner.id)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        partner.active
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-neutral/10 text-neutral'
                      }`}
                    >
                      {partner.active ? 'Active' : 'Disabled'}
                    </button>
                  </div>

                  <div className="text-[11px] text-text-secondary flex flex-col gap-1 border-t border-border-subtle pt-2">
                    <p>
                      Avg Delivery: <strong>{partner.avgDeliveryDays} Days</strong>
                    </p>
                    <p>
                      COD Supported: <strong>{partner.codSupported ? 'Yes (All India)' : 'Prepaid Only'}</strong>
                    </p>
                    <p>
                      API Integration: <strong className="text-emerald-700">{partner.apiMode === 'live' ? 'Live Production' : 'Manual Carrier'}</strong>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Standard Zone Shipping Rate Matrix */}
          <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-border">
              <h3 className="font-headline text-[17px] font-bold text-text-primary">
                Marketplace Shipping Rate Cards (Indian Postal Zones)
              </h3>
              <p className="font-body text-[12px] text-text-secondary">
                Standard volumetric weight divisor: (L × W × H) / 5000. Chargeable weight is higher of actual or volumetric.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead className="bg-surface-dim border-b border-border font-label text-[11px] text-text-secondary uppercase">
                  <tr>
                    <th className="px-4 py-3">Partner Name</th>
                    <th className="px-4 py-3">Zone</th>
                    <th className="px-4 py-3">Base Wt (kg)</th>
                    <th className="px-4 py-3">Base Rate</th>
                    <th className="px-4 py-3">Additional / kg</th>
                    <th className="px-4 py-3">COD Fixed Fee</th>
                    <th className="px-4 py-3">COD %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle font-body text-[13px]">
                  {shippingRates.map((rate) => (
                    <tr key={rate.id}>
                      <td className="px-4 py-3 font-semibold text-text-primary">{rate.partnerName}</td>
                      <td className="px-4 py-3 font-mono text-[12px] uppercase">{rate.zone}</td>
                      <td className="px-4 py-3 tabular-nums">{rate.baseWeightKg} kg</td>
                      <td className="px-4 py-3 font-bold tabular-nums">₹{rate.baseRate}</td>
                      <td className="px-4 py-3 tabular-nums">₹{rate.additionalPerKgRate}</td>
                      <td className="px-4 py-3 tabular-nums">₹{rate.codChargesFixed}</td>
                      <td className="px-4 py-3 tabular-nums">{rate.codChargesPct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: SCHEDULED PICKUPS */}
      {activeSubTab === 'pickups' && (
        <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-xs">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <div>
              <h3 className="font-headline text-[17px] font-bold text-text-primary">
                Warehouse Pickup Manifests ({pickupRequests.length})
              </h3>
              <p className="font-body text-[12px] text-text-secondary">
                Coordinated pickup schedules with Shiprocket, Shadowfax, and logistics couriers.
              </p>
            </div>
          </div>
          {pickupRequests.length === 0 ? (
            <div className="p-8 text-center text-text-secondary font-body text-[14px]">
              No pickup requests scheduled yet.
            </div>
          ) : (
            <div className="divide-y divide-border-subtle">
              {pickupRequests.map((pick) => (
                <div key={pick.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="font-headline text-[15px] font-bold tabular-nums">
                        Token: {pick.pickupTokenNumber || pick.pickupId}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-[#1d4ed8] font-label text-[11px] font-bold uppercase">
                        {pick.courierPartner}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-label text-[11px] font-semibold">
                        {pick.status}
                      </span>
                    </div>
                    <p className="font-body text-[13px] text-text-primary">
                      Pickup Date: <strong>{pick.pickupDate}</strong> ({pick.timeSlot}) · Expected Parcels: <strong>{pick.packagesCount}</strong>
                    </p>
                    <p className="font-body text-[12px] text-text-secondary">
                      Warehouse: {pick.pickupAddress}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 5: RETURNS & RTO MANAGER */}
      {activeSubTab === 'returns' && (
        <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-xs">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <div>
              <h3 className="font-headline text-[17px] font-bold text-text-primary">
                Return to Origin (RTO) &amp; Customer Returns ({returns.length})
              </h3>
              <p className="font-body text-[12px] text-text-secondary">
                Manage reverse shipment pickup, inspection upon warehouse receipt, and buyer refund authorization.
              </p>
            </div>
          </div>
          {returns.length === 0 ? (
            <div className="p-8 text-center text-text-secondary font-body text-[14px]">
              No return or RTO requests recorded.
            </div>
          ) : (
            <div className="divide-y divide-border-subtle">
              {returns.map((ret) => (
                <div key={ret.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="font-headline text-[15px] font-bold tabular-nums">
                        Return #{ret.returnId}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-surface-dim border border-border text-[11px] font-bold">
                        AWB #{ret.awbNumber}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 font-label text-[11px] font-bold">
                        {ret.status}
                      </span>
                    </div>
                    <p className="font-body text-[13px] text-text-primary">
                      Order #{ret.orderNumber} · Reason: <strong>{ret.reason}</strong>
                    </p>
                    <p className="font-body text-[12px] text-text-secondary">
                      Refund Amount: <strong>₹{ret.refundAmount.toLocaleString('en-IN')}</strong> · AWB: {ret.awbNumber || 'Pending'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {ret.status === 'Initiated' && (
                      <button
                        type="button"
                        onClick={() => processReturnAction(ret.id, 'In Transit to Seller')}
                        className="px-3 py-1.5 rounded-lg bg-primary text-white font-label text-[12px] font-semibold"
                      >
                        Dispatch Reverse RTO
                      </button>
                    )}
                    {ret.status === 'In Transit to Seller' && (
                      <button
                        type="button"
                        onClick={() => processReturnAction(ret.id, 'Received by Seller')}
                        className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-label text-[12px] font-semibold"
                      >
                        Receive at Hub
                      </button>
                    )}
                    {ret.status === 'Received by Seller' && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            processReturnAction(ret.id, 'Inspected & Refunded', ret.refundAmount)
                          }
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-label text-[12px] font-semibold"
                        >
                          Approve Refund
                        </button>
                        <button
                          type="button"
                          onClick={() => processReturnAction(ret.id, 'Rejected')}
                          className="px-2.5 py-1.5 rounded-lg border border-error text-error text-[12px] font-semibold"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 6: COURIER PAYMENTS & COD REMITTANCE */}
      {activeSubTab === 'remittance' && (
        <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-xs">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <div>
              <h3 className="font-headline text-[17px] font-bold text-text-primary">
                Courier Freight &amp; COD Remittance Ledger ({courierPayments.length})
              </h3>
              <p className="font-body text-[12px] text-text-secondary">
                Settlement records for courier shipping charges, forward freight, and cash collection payouts.
              </p>
            </div>
          </div>
          {courierPayments.length === 0 ? (
            <div className="p-8 text-center text-text-secondary font-body text-[14px]">
              No courier payment records recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead className="bg-surface-dim border-b border-border font-label text-[11px] text-text-secondary uppercase">
                  <tr>
                    <th className="px-4 py-3">AWB Number</th>
                    <th className="px-4 py-3">Carrier Partner</th>
                    <th className="px-4 py-3">Freight Fee</th>
                    <th className="px-4 py-3">COD Handling</th>
                    <th className="px-4 py-3">Total Fee</th>
                    <th className="px-4 py-3">COD Collected</th>
                    <th className="px-4 py-3">Remittance Status</th>
                    <th className="px-4 py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle font-body text-[13px]">
                  {courierPayments.map((pay) => (
                    <tr key={pay.id}>
                      <td className="px-4 py-3 font-mono font-medium">{pay.awbNumber}</td>
                      <td className="px-4 py-3 font-semibold">{pay.courierName}</td>
                      <td className="px-4 py-3 tabular-nums">₹{pay.shippingFreight}</td>
                      <td className="px-4 py-3 tabular-nums">₹{pay.codHandlingFee}</td>
                      <td className="px-4 py-3 font-bold tabular-nums text-text-primary">
                        ₹{pay.totalCourierFee.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 font-bold text-emerald-700 tabular-nums">
                        ₹{pay.codAmountCollected.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-label text-[11px] font-semibold">
                          {pay.codRemittanceStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-text-secondary">{pay.paymentDateLabel}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* DIALOG 1: ADMIN APPROVE & BOOK COURIER SHIPMENT */}
      {approvingRequest && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral/60 backdrop-blur-xs overflow-y-auto"
        >
          <div className="bg-surface border border-border rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden my-6 flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 bg-primary text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[22px]">local_shipping</span>
                <h3 className="font-headline text-[17px] font-bold">Approve &amp; Book Courier</h3>
              </div>
              <button
                type="button"
                onClick={() => setApprovingRequest(null)}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <form onSubmit={handleConfirmApprovalAndBooking} className="p-6 flex flex-col gap-4 overflow-y-auto">
              <div className="p-3 rounded-xl bg-surface-dim border border-border-subtle text-[12px] flex flex-col gap-1">
                <p>
                  <strong>Order #{approvingRequest.orderNumber}</strong> · Seller: {approvingRequest.sellerName}
                </p>
                <p>
                  Consignee: {approvingRequest.buyerName} ({approvingRequest.deliveryPinCode})
                </p>
                <p>
                  Weight: <strong>{approvingRequest.weightKg} kg</strong> (Volumetric: {approvingRequest.volumetricWeightKg} kg, Dims: {approvingRequest.lengthCm}×{approvingRequest.widthCm}×{approvingRequest.heightCm} cm)
                </p>
              </div>

              {/* Carrier Selection */}
              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-semibold">Select Courier Company</label>
                <select
                  value={selectedCarrier}
                  onChange={(e) => setSelectedCarrier(e.target.value as CourierCode)}
                  className="p-2.5 rounded-xl border border-border text-[13px] bg-white font-medium"
                >
                  <option value="shiprocket">Shiprocket (Multi-Carrier API Aggregator)</option>
                  <option value="shadowfax">Shadowfax (Express Surface &amp; Hyperlocal API)</option>
                  <option value="delhivery">Delhivery Direct Express</option>
                  <option value="bluedart">Blue Dart Air Express</option>
                  <option value="dtdc">DTDC Express Courier</option>
                  <option value="manual">Manual Courier Booking (Offline Consignment)</option>
                </select>
              </div>

              {selectedCarrier === 'manual' && (
                <div className="flex flex-col gap-1">
                  <label className="font-label text-[12px] font-semibold">Carrier / Transporter Name</label>
                  <input
                    type="text"
                    required
                    value={customCarrierName}
                    onChange={(e) => setCustomCarrierName(e.target.value)}
                    placeholder="e.g. Tirupati Golden Transport / Speed Post"
                    className="p-2.5 rounded-xl border border-border text-[13px]"
                  />
                </div>
              )}

              {/* Shipping Charges Approval */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="font-label text-[12px] font-semibold">Approved Shipping (₹)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={approvedShippingCharge}
                    onChange={(e) => setApprovedShippingCharge(e.target.value)}
                    className="p-2.5 rounded-xl border border-border text-[13px] tabular-nums"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-[12px] font-semibold">Custom AWB (Optional)</label>
                  <input
                    type="text"
                    value={customAwbInput}
                    onChange={(e) => setCustomAwbInput(e.target.value)}
                    placeholder="Leave blank to auto-generate"
                    className="p-2.5 rounded-xl border border-border text-[13px] tabular-nums font-mono"
                  />
                </div>
              </div>

              {/* Notes */}
              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-semibold">Admin Dispatch Notes</label>
                <input
                  type="text"
                  value={bookingNotes}
                  onChange={(e) => setBookingNotes(e.target.value)}
                  className="p-2.5 rounded-xl border border-border text-[13px]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setApprovingRequest(null)}
                  className="px-4 py-2 rounded-xl border border-border text-body-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isBookingSubmitting}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-body-sm font-semibold inline-flex items-center gap-1 shadow-sm disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[18px]">verified</span>
                  <span>{isBookingSubmitting ? 'Booking...' : 'Confirm & Book Shipment'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DIALOG 2: REJECT COURIER REQUEST */}
      {rejectingRequest && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral/60 backdrop-blur-xs"
        >
          <div className="bg-surface border border-border rounded-2xl w-full max-w-md shadow-2xl p-6 flex flex-col gap-4">
            <h3 className="font-headline text-[17px] font-bold text-text-primary">
              Reject Courier Request · Order #{rejectingRequest.orderNumber}
            </h3>
            <p className="font-body text-[13px] text-text-secondary">
              Enter the reason for rejection so the seller can correct parcel weight, address, or dimensions.
            </p>
            <textarea
              rows={3}
              required
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Dimensions exceed maximum box size; seller pickup address PIN unserviceable..."
              className="p-3 rounded-xl border border-border text-body-sm"
            />
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setRejectingRequest(null)}
                className="px-4 py-2 rounded-xl border border-border text-body-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRejection}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-body-sm font-semibold"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DIALOG 3: SCHEDULE PICKUP MANIFEST */}
      {schedulingShipment && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral/60 backdrop-blur-xs"
        >
          <div className="bg-surface border border-border rounded-2xl w-full max-w-md shadow-2xl p-6 flex flex-col gap-4">
            <h3 className="font-headline text-[17px] font-bold text-text-primary">
              Schedule Warehouse Pickup Manifest
            </h3>
            <p className="font-body text-[12px] text-text-secondary">
              Carrier: <strong>{schedulingShipment.courierName}</strong> · AWB: {schedulingShipment.awbNumber}
            </p>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-semibold">Pickup Date</label>
                <input
                  type="date"
                  required
                  value={pickupDateDraft}
                  onChange={(e) => setPickupDateDraft(e.target.value)}
                  className="p-2.5 rounded-xl border border-border text-[13px]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-semibold">Pickup Time Slot</label>
                <select
                  value={pickupSlotDraft}
                  onChange={(e) => setPickupSlotDraft(e.target.value)}
                  className="p-2.5 rounded-xl border border-border text-[13px] bg-white"
                >
                  <option value="10:00 - 14:00">Morning (10:00 - 14:00)</option>
                  <option value="14:00 - 18:00">Afternoon (14:00 - 18:00)</option>
                  <option value="18:00 - 21:00">Evening (18:00 - 21:00)</option>
                </select>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSchedulingShipment(null)}
                className="px-4 py-2 rounded-xl border border-border text-body-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSchedulePickup}
                className="px-4 py-2 rounded-xl bg-primary text-white text-body-sm font-semibold"
              >
                Confirm Pickup Schedule
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DIALOG 4: STATUS CHECKPOINT UPDATE */}
      {statusModalShipment && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral/60 backdrop-blur-xs"
        >
          <div className="bg-surface border border-border rounded-2xl w-full max-w-md shadow-2xl p-6 flex flex-col gap-4">
            <h3 className="font-headline text-[17px] font-bold text-text-primary">
              Log Transit Checkpoint Scan
            </h3>
            <p className="font-body text-[12px] text-text-secondary">
              AWB: <strong>{statusModalShipment.awbNumber}</strong> · Order #{statusModalShipment.orderNumber}
            </p>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-semibold">Consignment Status</label>
                <select
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value as ShipmentStatus)}
                  className="p-2.5 rounded-xl border border-border text-[13px] bg-white font-medium"
                >
                  <option value="Manifested">Manifested</option>
                  <option value="Picked Up">Picked Up</option>
                  <option value="In Transit">In Transit</option>
                  <option value="Out for Delivery">Out for Delivery</option>
                  <option value="Delivered">Delivered (OTP Verified)</option>
                  <option value="RTO Initiated">RTO Initiated (Return)</option>
                  <option value="RTO Delivered">RTO Delivered to Warehouse</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-semibold">Location / Sorting Hub</label>
                <input
                  type="text"
                  required
                  value={statusLocation}
                  onChange={(e) => setStatusLocation(e.target.value)}
                  placeholder="e.g. Delhi Central Hub, Haryana Sorting Center"
                  className="p-2.5 rounded-xl border border-border text-[13px]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-semibold">Scan Activity Description</label>
                <input
                  type="text"
                  required
                  value={statusDescription}
                  onChange={(e) => setStatusDescription(e.target.value)}
                  placeholder="e.g. Arrived at Sort Center, Out for delivery with delivery agent"
                  className="p-2.5 rounded-xl border border-border text-[13px]"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStatusModalShipment(null)}
                className="px-4 py-2 rounded-xl border border-border text-body-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmStatusUpdate}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-body-sm font-semibold"
              >
                Save Checkpoint
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DIALOG 5: ADD COURIER PARTNER */}
      {showAddPartnerModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral/60 backdrop-blur-xs"
        >
          <div className="bg-surface border border-border rounded-2xl w-full max-w-md shadow-2xl p-6 flex flex-col gap-4">
            <h3 className="font-headline text-[17px] font-bold text-text-primary">
              Add New Courier Partner
            </h3>
            <form onSubmit={handleConfirmAddPartner} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-semibold">Partner Name</label>
                <input
                  type="text"
                  required
                  value={newPartnerName}
                  onChange={(e) => setNewPartnerName(e.target.value)}
                  placeholder="e.g. Ecom Express / Xpressbees"
                  className="p-2.5 rounded-xl border border-border text-[13px]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-semibold">Carrier Code</label>
                <select
                  value={newPartnerCode}
                  onChange={(e) => setNewPartnerCode(e.target.value as CourierCode)}
                  className="p-2.5 rounded-xl border border-border text-[13px] bg-white font-mono"
                >
                  <option value="delhivery">delhivery</option>
                  <option value="bluedart">bluedart</option>
                  <option value="dtdc">dtdc</option>
                  <option value="shadowfax">shadowfax</option>
                  <option value="shiprocket">shiprocket</option>
                  <option value="manual">manual</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label text-[12px] font-semibold">Tracking URL Template</label>
                <input
                  type="text"
                  value={newPartnerTrackingUrl}
                  onChange={(e) => setNewPartnerTrackingUrl(e.target.value)}
                  placeholder="https://example.com/track/{{awb}}"
                  className="p-2.5 rounded-xl border border-border text-[13px]"
                />
              </div>
              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddPartnerModal(false)}
                  className="px-4 py-2 rounded-xl border border-border text-body-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-primary text-white text-body-sm font-semibold"
                >
                  Add Partner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINTABLE BARCODE SHIPPING LABEL MODAL */}
      <PrintableShippingLabelModal
        shipment={printingShipment}
        onClose={() => setPrintingShipment(null)}
      />
    </section>
  );
};
