import React from 'react';
import { Shipment } from '../types';

interface PrintableShippingLabelModalProps {
  shipment: Shipment | null;
  onClose: () => void;
}

export const PrintableShippingLabelModal: React.FC<PrintableShippingLabelModalProps> = ({
  shipment,
  onClose,
}) => {
  if (!shipment) return null;

  const handlePrint = () => {
    window.print();
  };

  const isCod = shipment.paymentMode === 'COD';

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral/60 backdrop-blur-xs overflow-y-auto"
    >
      <div className="bg-white text-neutral border border-border rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-6 flex flex-col max-h-[92vh]">
        {/* Modal Toolbar */}
        <div className="px-6 py-4 bg-neutral text-white flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[22px]">print</span>
            <div>
              <h3 className="font-headline text-[16px] font-bold">Standard Shipping Label (AWB)</h3>
              <p className="font-label text-[11px] text-white/70">
                Print 4×6 inch thermal or A4 adhesive manifest label
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white font-body text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">print</span>
              <span>Print Label</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              aria-label="Close"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
        </div>

        {/* Printable Label Container */}
        <div className="p-6 overflow-y-auto bg-slate-50 flex justify-center">
          <div className="w-full max-w-lg bg-white border-2 border-black p-4 font-mono text-black text-xs leading-tight shadow-sm flex flex-col gap-3">
            {/* Header: Brand & Routing Hub */}
            <div className="border-b-2 border-black pb-2 flex items-center justify-between">
              <div>
                <p className="font-sans text-[15px] font-black tracking-wider uppercase">
                  NARESH BHAI SHOPPING
                </p>
                <p className="text-[10px] uppercase font-sans text-gray-700">
                  Premium Footwear Logistics · All-India Express
                </p>
              </div>
              <div className="text-right">
                <span className="inline-block px-2.5 py-1 bg-black text-white font-sans font-black text-sm uppercase">
                  {shipment.courierName}
                </span>
                <p className="text-[10px] font-bold mt-0.5">HUB: EXPRESS AIR / SURFACE</p>
              </div>
            </div>

            {/* AWB Barcode Simulation */}
            <div className="border-b-2 border-black pb-3 text-center flex flex-col items-center">
              <p className="text-[10px] uppercase tracking-widest text-gray-600 mb-1">
                CONSIGNMENT AIR WAYBILL (AWB)
              </p>
              {/* Visual Barcode Bars */}
              <div
                className="w-full h-14 flex items-center justify-center gap-0.5 overflow-hidden my-1 bg-white px-4"
                aria-hidden="true"
              >
                {Array.from({ length: 65 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-full bg-black"
                    style={{
                      width: i % 5 === 0 ? '4px' : i % 3 === 0 ? '2.5px' : i % 2 === 0 ? '1px' : '2px',
                      opacity: i % 7 === 0 ? 0 : 1,
                    }}
                  />
                ))}
              </div>
              <p className="font-sans font-black text-xl tracking-widest tabular-nums mt-1">
                {shipment.awbNumber}
              </p>
            </div>

            {/* Ship To & Destination Routing Block */}
            <div className="grid grid-cols-3 border-b-2 border-black pb-3 gap-2">
              <div className="col-span-2 pr-2 border-r border-black">
                <p className="text-[9px] font-bold uppercase tracking-wider text-gray-700 mb-0.5">
                  SHIP TO (CONSIGNEE):
                </p>
                <p className="font-sans text-sm font-bold uppercase">{shipment.buyerName}</p>
                <p className="font-sans text-[11px] mt-0.5">{shipment.deliveryAddress}</p>
                <p className="font-sans text-[11px] font-bold mt-1">
                  PIN CODE: <span className="text-sm font-black underline">{shipment.pinCode}</span>
                </p>
                <p className="font-sans text-[11px] mt-0.5">Phone: {shipment.buyerPhone}</p>
              </div>
              <div className="col-span-1 flex flex-col justify-between text-center pl-1">
                <div>
                  <p className="text-[9px] font-bold uppercase text-gray-700">DEST SORT</p>
                  <p className="font-sans font-black text-2xl uppercase mt-1">
                    {shipment.pinCode ? shipment.pinCode.slice(0, 3) : 'DEL'}
                  </p>
                </div>
                <div className="border border-black p-1 bg-gray-100">
                  <p className="text-[9px] font-bold uppercase text-gray-600">STATUS</p>
                  <p className="font-sans font-bold text-xs uppercase">{shipment.status}</p>
                </div>
              </div>
            </div>

            {/* COD or Prepaid Notice Box */}
            <div className={`p-2.5 border-2 text-center uppercase ${
              isCod ? 'border-black bg-yellow-100' : 'border-black bg-gray-100'
            }`}>
              {isCod ? (
                <div>
                  <p className="font-sans font-black text-base tracking-wider text-red-700">
                    CASH ON DELIVERY (COD)
                  </p>
                  <p className="font-sans font-black text-lg mt-0.5">
                    COLLECT CASH: ₹{shipment.codAmount.toLocaleString('en-IN')}
                  </p>
                </div>
              ) : (
                <div>
                  <p className="font-sans font-black text-sm tracking-wider text-green-800">
                    PREPAID SHIPMENT
                  </p>
                  <p className="font-sans font-bold text-xs text-gray-700 mt-0.5">
                    DO NOT COLLECT CASH FROM CUSTOMER
                  </p>
                </div>
              )}
            </div>

            {/* Package Details & Item Manifest */}
            <div className="grid grid-cols-2 border-b-2 border-black pb-2 text-[11px] font-sans gap-2">
              <div>
                <p className="font-bold text-gray-700 text-[10px]">ORDER &amp; CARTON DETAILS</p>
                <p>Order #: <strong>{shipment.orderNumber}</strong></p>
                <p>Date: {shipment.createdAtLabel || 'Recent'}</p>
                <p>Estimated Delivery: <strong>{shipment.estimatedDelivery}</strong></p>
                <p>Shipping Charges: <strong>₹{shipment.shippingCharges}</strong></p>
              </div>
              <div>
                <p className="font-bold text-gray-700 text-[10px]">WEIGHT &amp; DIMENSIONS</p>
                <p>Consignment Wt: <strong>{shipment.weightKg} kg</strong></p>
                <p>Box Dims: <strong>{shipment.dimensions}</strong></p>
                <p>Pickup Slot: {shipment.pickupDate} ({shipment.pickupTimeSlot})</p>
                <p>Carrier Code: {shipment.courierPartnerId}</p>
              </div>
            </div>

            {/* Shipper Details (Sold By & Return Warehouse) */}
            <div className="pt-1 text-[10px] font-sans flex flex-col gap-0.5">
              <p className="font-bold uppercase text-gray-700">
                SOLD BY / RETURN ADDRESS (IF UNDELIVERED):
              </p>
              <p className="font-bold">{shipment.sellerName} · Naresh Bhai Footwear Hub</p>
              <p>Agra Central Market, Hing Ki Mandi, Agra UP - PIN 282001</p>
              <p className="text-gray-600">GSTIN: 27AABCN4482K1Z4 · Origin Station: AGRA HUB</p>
            </div>

            {/* Footer Notice */}
            <div className="border-t border-black pt-1.5 text-[9px] text-gray-600 text-center font-sans">
              Goods dispatched under Naresh Bhai Marketplace Courier Master Agreement. Track live at nareshbhaishopping.in
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
