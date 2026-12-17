import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { SmartImage } from '../components/SmartImage';

export const SellerDashboardPage: React.FC = () => {
  const {
    products,
    bulkOrders,
    payouts,
    publishProduct,
    updateBulkOrderStatus,
    saveDocumentToDrive,
    navigate,
    showToast,
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState<'overview' | 'upload' | 'bulk' | 'payouts'>('overview');
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState('Safety Shoes');
  const [retailPrice, setRetailPrice] = useState('2499');
  const [wholesalePrice, setWholesalePrice] = useState('1550');
  const [moq, setMoq] = useState('12');
  const [stockQty, setStockQty] = useState('240');
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const lowStockCount = products.filter((p) => p.stockQty < 25).length;

  const buildSalesCsv = () => {
    const header = 'SKU,Product,RetailPrice,WholesalePrice,MOQ,StockQty\n';
    const rows = products
      .slice(0, 12)
      .map((p) => `${p.sku},"${p.name}",${p.retailPrice},${p.wholesalePrice},${p.moq},${p.stockQty}`)
      .join('\n');
    return header + rows;
  };

  const handleExportCsv = () => {
    const csv = buildSalesCsv();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'naresh_bhai_seller_sales_report.csv';
    link.click();
    URL.revokeObjectURL(url);
    showToast('CSV sales report exported');
  };

  const handleBackupSalesToDrive = async () => {
    const csv = buildSalesCsv();
    await saveDocumentToDrive(
      `NareshBhai_Seller_Sales_${new Date().toISOString().slice(0, 10)}.csv`,
      csv,
      'text/csv'
    );
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await publishProduct({
      name: prodName,
      category: prodCategory,
      retailPrice: Number(retailPrice),
      wholesalePrice: Number(wholesalePrice),
      moq: Number(moq),
      stockQty: Number(stockQty),
    });
    setUploadSuccess(true);
    setProdName('');
  };

  return (
    <main className="flex-1 bg-surface-dim">
      {/* Portal Top Banner */}
      <div className="bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-on-primary text-title-lg" aria-hidden="true">
                store
              </span>
            </div>
            <div>
              <h1 className="font-headline text-title-lg text-text-primary leading-tight">
                Seller &amp; Wholesale Dashboard
              </h1>
              <p className="font-label text-label-sm text-text-secondary">
                Apex Footwear Industries · Verified Manufacturer Account
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent text-neutral font-label text-label-sm font-medium tabular-nums">
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                warning
              </span>
              {lowStockCount} Low Stock Alert{lowStockCount === 1 ? '' : 's'}
            </span>
            <button
              type="button"
              onClick={() => navigate('register')}
              className="font-body text-body-sm text-text-secondary hover:text-primary px-3 py-1.5"
            >
              Switch Business Account
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center gap-1.5 bg-surface-container hover:bg-surface-dim text-text-primary border border-border font-body text-body-sm font-medium px-4 py-2 rounded-lg"
            >
              View Storefront
            </button>
          </div>
        </div>

        {/* Portal Tabs */}
        <nav aria-label="Seller Portal Sections" className="border-t border-border-subtle bg-surface">
          <div className="max-w-7xl mx-auto px-6 flex items-center gap-6 overflow-x-auto">
            {[
              { id: 'overview', label: 'Sales Reports & Overview' },
              { id: 'upload', label: 'Seller Product Upload' },
              { id: 'bulk', label: 'Party-to-Party Bulk Orders' },
              { id: 'payouts', label: 'Commission & Payout Records' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`py-3 border-b-2 font-body text-body-sm whitespace-nowrap transition-colors ${
                    active
                      ? 'border-primary text-primary font-medium'
                      : 'border-transparent text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      <div className="max-w-7xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
        {/* KPI Summary Row */}
        <section aria-label="Seller Key Metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-1 shadow-sm">
            <span className="font-label text-label-sm text-text-secondary">
              Total Wholesale &amp; Retail Sales
            </span>
            <span className="font-headline text-headline-md text-text-primary tabular-nums">
              ₹14,82,500
            </span>
            <span className="font-label text-label-sm text-primary-hover font-medium">
              +18.4% vs last month
            </span>
          </div>

          <div className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-1 shadow-sm">
            <span className="font-label text-label-sm text-text-secondary">
              Active Party-to-Party Bulk Orders
            </span>
            <span className="font-headline text-headline-md text-text-primary tabular-nums">
              {bulkOrders.length + 32} Orders
            </span>
            <span className="font-label text-label-sm text-text-secondary tabular-nums">
              1,420 pairs queued for dispatch
            </span>
          </div>

          <div className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-1 shadow-sm">
            <span className="font-label text-label-sm text-text-secondary">
              Platform Seller Commission (5%)
            </span>
            <span className="font-headline text-headline-md text-text-primary tabular-nums">
              ₹74,125
            </span>
            <span className="font-label text-label-sm text-text-secondary">
              Auto-deducted per settled invoice
            </span>
          </div>

          <div className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-1 shadow-sm">
            <span className="font-label text-label-sm text-text-secondary">
              Net Seller Payouts Settled
            </span>
            <span className="font-headline text-headline-md text-text-primary tabular-nums">
              ₹12,90,400
            </span>
            <span className="font-label text-label-sm text-primary font-medium tabular-nums">
              ₹1,17,975 next payout Fri
            </span>
          </div>
        </section>

        {/* TAB 1: Overview & Seller Sales Reports */}
        {activeTab === 'overview' && (
          <section className="bg-surface border border-border rounded-xl overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-border flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-headline text-title-lg text-text-primary">
                  Seller Sales Reports (Retail vs Wholesale)
                </h2>
                <p className="font-body text-body-sm text-text-secondary">
                  SKU performance across retail units, bulk MOQ cartons, and net margin.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 bg-surface-container hover:bg-surface-dim text-text-primary border border-border font-body text-body-sm font-medium px-4 py-2 rounded-lg"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    download
                  </span>
                  <span>Export CSV Report</span>
                </button>
                <button
                  type="button"
                  onClick={handleBackupSalesToDrive}
                  className="inline-flex items-center gap-1.5 bg-primary hover:bg-primary-hover text-on-primary font-body text-body-sm font-medium px-4 py-2 rounded-lg"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    add_to_drive
                  </span>
                  <span>Save to Google Drive</span>
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-dim border-b border-border">
                  <tr>
                    <th className="px-6 py-3 font-label text-label-sm text-text-secondary">
                      Product
                    </th>
                    <th className="px-6 py-3 font-label text-label-sm text-text-secondary">
                      Retail Price
                    </th>
                    <th className="px-6 py-3 font-label text-label-sm text-text-secondary">
                      Wholesale Price (MOQ)
                    </th>
                    <th className="px-6 py-3 font-label text-label-sm text-text-secondary">
                      Pairs Sold
                    </th>
                    <th className="px-6 py-3 font-label text-label-sm text-text-secondary">
                      Stock Status
                    </th>
                    <th className="px-6 py-3 font-label text-label-sm text-text-secondary">
                      Gross Revenue
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {products.slice(0, 6).map((p, idx) => {
                    const sold = [480, 210, 165, 192, 144, 120][idx] || 95;
                    const gross = sold * p.wholesalePrice;
                    const isLow = p.stockQty < 25;
                    return (
                      <tr key={p.id} className="hover:bg-surface-dim">
                        <td className="px-6 py-4 flex items-center gap-3">
                          <div className="w-12 h-9 rounded border border-border overflow-hidden bg-surface-container shrink-0">
                            <SmartImage
                              src={p.imageUrl}
                              alt={p.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <button
                              type="button"
                              onClick={() => navigate('product', p.id)}
                              className="font-body text-body-sm font-medium text-text-primary hover:text-primary text-left"
                            >
                              {p.name}
                            </button>
                            <p className="font-label text-label-sm text-text-secondary">
                              SKU: {p.sku}
                            </p>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-body text-body-sm text-text-primary tabular-nums">
                          ₹{p.retailPrice.toLocaleString('en-IN')}
                        </td>
                        <td className="px-6 py-4 font-body text-body-sm text-primary font-medium tabular-nums">
                          ₹{p.wholesalePrice.toLocaleString('en-IN')} (MOQ {p.moq})
                        </td>
                        <td className="px-6 py-4 font-body text-body-sm text-text-primary tabular-nums">
                          {sold} pairs
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                              isLow
                                ? 'bg-accent text-neutral font-medium'
                                : 'bg-success/15 text-text-primary'
                            }`}
                          >
                            {isLow ? `Low Stock (${p.stockQty})` : `${p.stockQty} in stock`}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-body text-body-sm font-medium text-text-primary tabular-nums">
                          ₹{gross.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 2: Seller Product Upload */}
        {activeTab === 'upload' && (
          <section className="bg-surface border border-border rounded-xl p-6 md:p-8 shadow-sm">
            <h2 className="font-headline text-headline-sm text-text-primary mb-1">
              Seller Product Upload
            </h2>
            <p className="font-body text-body-sm text-text-secondary mb-6">
              Publish footwear with separate Retail Price, Wholesale Price, and Minimum Order
              Quantity (MOQ).
            </p>
            <form onSubmit={handleUploadSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="md:col-span-2 flex flex-col gap-1.5">
                <label className="font-label text-label-sm text-text-primary font-medium">
                  Product Name
                </label>
                <input
                  type="text"
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="e.g., StridePro Safety Steel-Toe Boot"
                  className="bg-surface border border-border rounded-lg px-3.5 py-2.5 text-body-sm"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-sm text-text-primary font-medium">
                  Category
                </label>
                <select
                  value={prodCategory}
                  onChange={(e) => setProdCategory(e.target.value)}
                  className="bg-surface border border-border rounded-lg px-3.5 py-2.5 text-body-sm"
                >
                  <option>Safety Shoes</option>
                  <option>Sports Shoes</option>
                  <option>Sneakers</option>
                  <option>Formal Shoes</option>
                  <option>School Shoes</option>
                  <option>Sandals &amp; Slippers</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-sm text-text-primary font-medium">
                  Retail Price (MRP ₹)
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={retailPrice}
                  onChange={(e) => setRetailPrice(e.target.value)}
                  className="bg-surface border border-border rounded-lg px-3.5 py-2.5 text-body-sm tabular-nums"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-sm text-text-primary font-medium">
                  Wholesale Price (₹ / pair)
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={wholesalePrice}
                  onChange={(e) => setWholesalePrice(e.target.value)}
                  className="bg-surface border border-border rounded-lg px-3.5 py-2.5 text-body-sm tabular-nums"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-sm text-text-primary font-medium">
                  Minimum Order Quantity (MOQ)
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={moq}
                  onChange={(e) => setMoq(e.target.value)}
                  className="bg-surface border border-border rounded-lg px-3.5 py-2.5 text-body-sm tabular-nums"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-sm text-text-primary font-medium">
                  Initial Stock (Pairs)
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={stockQty}
                  onChange={(e) => setStockQty(e.target.value)}
                  className="bg-surface border border-border rounded-lg px-3.5 py-2.5 text-body-sm tabular-nums"
                />
              </div>
              <div className="md:col-span-3 flex flex-wrap items-center justify-end gap-4 pt-2">
                {uploadSuccess && (
                  <span className="font-body text-body-sm text-success font-medium">
                    Product published live to the marketplace!
                  </span>
                )}
                <button
                  type="submit"
                  className="bg-primary hover:bg-primary-hover text-on-primary font-body text-body-sm font-medium px-6 py-2.5 rounded-lg"
                >
                  Publish Product
                </button>
              </div>
            </form>
          </section>
        )}

        {/* TAB 3: Party-to-Party Bulk Orders */}
        {activeTab === 'bulk' && (
          <section className="bg-surface border border-border rounded-xl overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-border">
              <h2 className="font-headline text-title-lg text-text-primary">
                Party-to-Party Bulk Orders
              </h2>
              <p className="font-body text-body-sm text-text-secondary">
                Direct wholesale purchase orders from verified distributors and retailers.
              </p>
            </div>
            <div className="divide-y divide-border-subtle">
              {bulkOrders.map((bo) => (
                <div
                  key={bo.id}
                  className="px-6 py-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-title text-body-md font-semibold text-text-primary">
                      {bo.poNumber} · {bo.buyerCompany} ({bo.buyerRole}, {bo.city})
                    </p>
                    <p className="font-body text-body-sm text-text-secondary">
                      {bo.pairs} pairs × {bo.productName} (MOQ Tier: ₹
                      {bo.tierPrice.toLocaleString('en-IN')}/pair) · GSTIN: {bo.gstin}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-headline text-title-lg text-text-primary tabular-nums">
                      ₹{bo.totalAmount.toLocaleString('en-IN')}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full font-label text-label-sm font-medium ${
                        bo.status === 'Awaiting Approval'
                          ? 'bg-accent text-neutral'
                          : bo.status === 'Dispatched'
                          ? 'bg-success/15 text-text-primary'
                          : 'bg-primary/10 text-primary'
                      }`}
                    >
                      {bo.status}
                    </span>
                    {bo.status === 'Awaiting Approval' && (
                      <button
                        type="button"
                        onClick={() => updateBulkOrderStatus(bo.id, 'Ready for Dispatch')}
                        className="px-3.5 py-1.5 rounded-lg bg-primary text-on-primary font-body text-body-sm font-medium"
                      >
                        Approve PO
                      </button>
                    )}
                    {bo.status === 'Ready for Dispatch' && (
                      <button
                        type="button"
                        onClick={() => updateBulkOrderStatus(bo.id, 'Dispatched')}
                        className="px-3.5 py-1.5 rounded-lg bg-neutral text-on-primary font-body text-body-sm font-medium"
                      >
                        Mark Dispatched
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 4: Commission & Payout Records */}
        {activeTab === 'payouts' && (
          <section className="bg-surface border border-border rounded-xl overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-border">
              <h2 className="font-headline text-title-lg text-text-primary">
                Seller Commission &amp; Payout Records
              </h2>
              <p className="font-body text-body-sm text-text-secondary">
                Automated bank settlements after 5% marketplace commission and TDS.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-dim border-b border-border">
                  <tr>
                    <th className="px-6 py-3 font-label text-label-sm text-text-secondary">
                      Payout ID
                    </th>
                    <th className="px-6 py-3 font-label text-label-sm text-text-secondary">
                      Settlement Date
                    </th>
                    <th className="px-6 py-3 font-label text-label-sm text-text-secondary">
                      Gross Sales
                    </th>
                    <th className="px-6 py-3 font-label text-label-sm text-text-secondary">
                      Commission (5%)
                    </th>
                    <th className="px-6 py-3 font-label text-label-sm text-text-secondary">
                      Net Payout
                    </th>
                    <th className="px-6 py-3 font-label text-label-sm text-text-secondary">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {payouts.map((pay) => (
                    <tr key={pay.id}>
                      <td className="px-6 py-4 font-body text-body-sm font-medium text-text-primary tabular-nums">
                        {pay.payoutId}
                      </td>
                      <td className="px-6 py-4 font-body text-body-sm text-text-secondary tabular-nums">
                        {pay.settlementDate}
                      </td>
                      <td className="px-6 py-4 font-body text-body-sm text-text-primary tabular-nums">
                        ₹{pay.grossSales.toLocaleString('en-IN')}
                      </td>
                      <td className="px-6 py-4 font-body text-body-sm text-text-secondary tabular-nums">
                        ₹{pay.commission.toLocaleString('en-IN')}
                      </td>
                      <td className="px-6 py-4 font-body text-body-sm font-medium text-text-primary tabular-nums">
                        ₹{pay.netPayout.toLocaleString('en-IN')}
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-0.5 rounded-full bg-success/15 text-text-primary font-label text-label-sm">
                          Settled ({pay.utrNumber})
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </main>
  );
};
