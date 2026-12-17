import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import {
  createDriveFolder,
  deleteDriveFile,
  downloadDriveFile,
  DriveApiError,
  type DriveMimeFilter,
  listDriveFiles,
  renameDriveFile,
  uploadFileToDrive,
} from '../services/driveApi';
import { DriveFileItem } from '../types';

function formatBytes(sizeStr?: string): string {
  const bytes = Number(sizeStr);
  if (!sizeStr || Number.isNaN(bytes) || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatModifiedDate(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getFileIcon(mimeType: string): string {
  if (mimeType === 'application/vnd.google-apps.folder') return 'folder';
  if (mimeType === 'application/vnd.google-apps.spreadsheet' || mimeType === 'text/csv') {
    return 'table_chart';
  }
  if (mimeType === 'application/vnd.google-apps.document') return 'description';
  if (mimeType === 'application/vnd.google-apps.presentation') return 'slideshow';
  if (mimeType === 'application/pdf') return 'picture_as_pdf';
  if (mimeType.startsWith('image/')) return 'image';
  return 'insert_drive_file';
}

function getMimeLabel(mimeType: string): string {
  if (mimeType === 'application/vnd.google-apps.folder') return 'Folder';
  if (mimeType === 'application/vnd.google-apps.spreadsheet') return 'Google Sheet';
  if (mimeType === 'application/vnd.google-apps.document') return 'Google Doc';
  if (mimeType === 'application/vnd.google-apps.presentation') return 'Google Slides';
  if (mimeType === 'application/pdf') return 'PDF Document';
  if (mimeType === 'text/csv') return 'CSV Report';
  if (mimeType === 'text/plain') return 'Text / Invoice';
  if (mimeType.startsWith('image/')) return 'Image';
  return 'File';
}

export const GoogleDrivePage: React.FC = () => {
  const {
    user,
    driveAccessToken,
    isCheckingDriveAuth,
    isDriveSigningIn,
    driveAuthNotice,
    connectGoogleDrive,
    invalidateDriveToken,
    products,
    orders,
    navigate,
    showToast,
  } = useMarketplace();

  const [files, setFiles] = useState<DriveFileItem[]>([]);
  const [nextPageToken, setNextPageToken] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [needsReauth, setNeedsReauth] = useState(false);

  const [driveSearch, setDriveSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [mimeFilter, setMimeFilter] = useState<DriveMimeFilter>('all');

  const [newFolderName, setNewFolderName] = useState('');
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Pending confirmation states for mutating / destructive operations
  const [pendingRename, setPendingRename] = useState<{
    file: DriveFileItem;
    newName: string;
  } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{
    file: DriveFileItem;
    permanent: boolean;
  } | null>(null);
  const [mutating, setMutating] = useState(false);

  const loadFiles = useCallback(
    async (opts?: { append?: boolean; pageToken?: string }) => {
      if (!driveAccessToken) return;
      setLoading(true);
      setApiError(null);
      setNeedsReauth(false);
      try {
        const res = await listDriveFiles({
          accessToken: driveAccessToken,
          searchQuery: appliedSearch,
          mimeFilter,
          pageToken: opts?.pageToken,
        });
        setFiles((prev) => (opts?.append ? [...prev, ...res.files] : res.files));
        setNextPageToken(res.nextPageToken);
      } catch (err) {
        if (err instanceof DriveApiError && err.status === 401) {
          invalidateDriveToken();
          setNeedsReauth(true);
          setApiError('Your Google Drive access session expired. Please sign in again to continue.');
        } else {
          setApiError(
            err instanceof Error ? err.message : 'Unable to fetch files from Google Drive.'
          );
        }
      } finally {
        setLoading(false);
      }
    },
    [appliedSearch, driveAccessToken, invalidateDriveToken, mimeFilter]
  );

  useEffect(() => {
    if (driveAccessToken) {
      loadFiles();
    } else {
      setFiles([]);
      setNextPageToken(undefined);
    }
  }, [driveAccessToken, loadFiles]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedSearch(driveSearch.trim());
  };

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!driveAccessToken || !newFolderName.trim()) return;
    setCreatingFolder(true);
    try {
      const created = await createDriveFolder({
        accessToken: driveAccessToken,
        name: newFolderName.trim(),
      });
      setFiles((prev) => [created, ...prev]);
      setNewFolderName('');
      showToast(`Folder "${created.name}" created in Google Drive`);
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        invalidateDriveToken();
        setNeedsReauth(true);
      }
      setApiError(err instanceof Error ? err.message : 'Failed to create folder.');
    } finally {
      setCreatingFolder(false);
    }
  };

  const handleLocalFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !driveAccessToken) return;
    setUploadingFile(true);
    setApiError(null);
    try {
      const created = await uploadFileToDrive({
        accessToken: driveAccessToken,
        fileName: file.name,
        content: file,
        mimeType: file.type || 'application/octet-stream',
      });
      setFiles((prev) => [created, ...prev]);
      showToast(`Uploaded "${created.name}" to Google Drive`);
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        invalidateDriveToken();
        setNeedsReauth(true);
      }
      setApiError(err instanceof Error ? err.message : 'Failed to upload file.');
    } finally {
      setUploadingFile(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveCatalogCsvToDrive = async () => {
    if (!driveAccessToken) return;
    setUploadingFile(true);
    setApiError(null);
    try {
      const header = 'SKU,Product,Category,RetailPriceINR,WholesalePriceINR,MOQ,StockQty\n';
      const rows = products
        .map(
          (p) =>
            `"${p.sku}","${p.name.replace(/"/g, '""')}","${p.category}",${p.retailPrice},${p.wholesalePrice},${p.moq},${p.stockQty}`
        )
        .join('\n');
      const fileName = `NareshBhai_Catalog_${new Date().toISOString().slice(0, 10)}.csv`;
      const created = await uploadFileToDrive({
        accessToken: driveAccessToken,
        fileName,
        content: header + rows,
        mimeType: 'text/csv',
      });
      setFiles((prev) => [created, ...prev]);
      showToast(`Catalog backed up to Drive as "${created.name}"`);
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        invalidateDriveToken();
        setNeedsReauth(true);
      }
      setApiError(err instanceof Error ? err.message : 'Failed to back up catalog.');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSaveOrdersLedgerToDrive = async () => {
    if (!driveAccessToken) return;
    setUploadingFile(true);
    setApiError(null);
    try {
      const header = 'OrderNumber,Buyer,Mode,Pairs,TotalAmountINR,PaymentStatus,OrderStatus,Tracking\n';
      const rows = orders
        .map(
          (o) =>
            `"${o.orderNumber}","${o.buyerName.replace(/"/g, '""')}",${o.orderMode},${o.totalPairs},${o.totalAmount},"${o.paymentStatus}","${o.orderStatus}","${o.trackingNumber}"`
        )
        .join('\n');
      const fileName = `NareshBhai_Orders_GST_${new Date().toISOString().slice(0, 10)}.csv`;
      const created = await uploadFileToDrive({
        accessToken: driveAccessToken,
        fileName,
        content: header + rows,
        mimeType: 'text/csv',
      });
      setFiles((prev) => [created, ...prev]);
      showToast(`Orders ledger saved to Drive as "${created.name}"`);
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        invalidateDriveToken();
        setNeedsReauth(true);
      }
      setApiError(err instanceof Error ? err.message : 'Failed to save orders ledger.');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleDownload = async (file: DriveFileItem) => {
    if (!driveAccessToken) return;
    try {
      await downloadDriveFile({ accessToken: driveAccessToken, file });
      showToast(`Downloading "${file.name}"`);
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        invalidateDriveToken();
        setNeedsReauth(true);
      }
      setApiError(err instanceof Error ? err.message : 'Failed to download file.');
    }
  };

  const confirmRename = async () => {
    if (!driveAccessToken || !pendingRename || !pendingRename.newName.trim()) return;
    setMutating(true);
    try {
      const updated = await renameDriveFile({
        accessToken: driveAccessToken,
        fileId: pendingRename.file.id,
        newName: pendingRename.newName.trim(),
      });
      setFiles((prev) => prev.map((f) => (f.id === updated.id ? { ...f, ...updated } : f)));
      showToast(`Renamed to "${updated.name}"`);
      setPendingRename(null);
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        invalidateDriveToken();
        setNeedsReauth(true);
      }
      setApiError(err instanceof Error ? err.message : 'Failed to rename file.');
    } finally {
      setMutating(false);
    }
  };

  const confirmDelete = async () => {
    if (!driveAccessToken || !pendingDelete) return;
    setMutating(true);
    try {
      await deleteDriveFile({
        accessToken: driveAccessToken,
        fileId: pendingDelete.file.id,
        permanent: pendingDelete.permanent,
      });
      setFiles((prev) => prev.filter((f) => f.id !== pendingDelete.file.id));
      showToast(
        pendingDelete.permanent
          ? `Permanently deleted "${pendingDelete.file.name}"`
          : `Moved "${pendingDelete.file.name}" to Google Drive Trash`
      );
      setPendingDelete(null);
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        invalidateDriveToken();
        setNeedsReauth(true);
      }
      setApiError(err instanceof DriveApiError ? err.message : 'Failed to delete file.');
    } finally {
      setMutating(false);
    }
  };

  // Loading gate while verifying auth state
  if (isCheckingDriveAuth) {
    return (
      <main className="flex-1 bg-surface-dim flex items-center justify-center p-8">
        <div className="bg-surface border border-border rounded-xl p-8 max-w-md w-full flex flex-col items-center gap-4 shadow-sm">
          <div className="w-10 h-10 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
          <p className="font-body text-body-sm text-text-secondary">
            Checking Google Drive connection...
          </p>
        </div>
      </main>
    );
  }

  // Signed-out / token-missing gate (no fake or seeded Drive files)
  if (!driveAccessToken) {
    return (
      <main className="flex-1 bg-surface-dim">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="bg-surface border border-border rounded-2xl p-8 md:p-10 shadow-sm flex flex-col gap-6">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-on-primary text-headline-sm" aria-hidden="true">
                    add_to_drive
                  </span>
                </div>
                <div>
                  <span className="inline-flex px-2.5 py-0.5 rounded-full bg-primary/10 text-primary-hover font-label text-label-sm font-medium">
                    Google Drive Workspace
                  </span>
                  <h1 className="font-headline text-headline-sm text-text-primary mt-1">
                    Connect Your Google Drive
                  </h1>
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

            <p className="font-body text-body-md text-text-secondary">
              Sign in with Google to access your real Google Drive files directly inside Naresh
              Bhai Footwear Marketplace. Connecting Google Drive unlocks:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-surface-dim border border-border-subtle flex flex-col gap-1.5">
                <span className="material-symbols-outlined text-primary text-title-lg" aria-hidden="true">
                  folder_open
                </span>
                <h2 className="font-title text-body-md font-semibold text-text-primary">
                  Browse &amp; Search Files
                </h2>
                <p className="font-body text-body-sm text-text-secondary">
                  View folders, spreadsheets, PDFs, KYC certificates, and product images stored in
                  your Drive.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-surface-dim border border-border-subtle flex flex-col gap-1.5">
                <span className="material-symbols-outlined text-primary text-title-lg" aria-hidden="true">
                  cloud_upload
                </span>
                <h2 className="font-title text-body-md font-semibold text-text-primary">
                  Backup Invoices &amp; Catalogs
                </h2>
                <p className="font-body text-body-sm text-text-secondary">
                  Save GST invoices, wholesale purchase orders, and live SKU catalogs directly into
                  Google Drive.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-surface-dim border border-border-subtle flex flex-col gap-1.5">
                <span className="material-symbols-outlined text-primary text-title-lg" aria-hidden="true">
                  verified_user
                </span>
                <h2 className="font-title text-body-md font-semibold text-text-primary">
                  Protected Actions
                </h2>
                <p className="font-body text-body-sm text-text-secondary">
                  Every rename, overwrite, or file removal asks for your explicit confirmation
                  before executing.
                </p>
              </div>
            </div>

            {(driveAuthNotice || apiError) && (
              <div className="p-4 rounded-xl bg-error/10 border border-error/30 text-error font-body text-body-sm">
                {driveAuthNotice || apiError}
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <GoogleSignInButton
                onClick={connectGoogleDrive}
                disabled={isDriveSigningIn}
                label={user ? 'Reconnect Google Drive' : 'Sign in with Google'}
              />
              {user && (
                <span className="font-label text-label-sm text-text-secondary">
                  Signed in as {user.email} — authorize Google Drive session to load live files.
                </span>
              )}
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-surface-dim">
      {/* Sub-header */}
      <div className="bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-on-primary text-title-lg" aria-hidden="true">
                add_to_drive
              </span>
            </div>
            <div>
              <h1 className="font-headline text-title-lg text-text-primary leading-tight">
                Google Drive Business Vault
              </h1>
              <p className="font-label text-label-sm text-text-secondary">
                Connected as {user?.email || 'Google Account'} · Live Google Drive v3 API
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleSaveCatalogCsvToDrive}
              disabled={uploadingFile}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container hover:bg-border/40 border border-border font-body text-body-sm font-medium text-text-primary disabled:opacity-60 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
                inventory_2
              </span>
              <span>Save Catalog CSV</span>
            </button>
            <button
              type="button"
              onClick={handleSaveOrdersLedgerToDrive}
              disabled={uploadingFile}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container hover:bg-border/40 border border-border font-body text-body-sm font-medium text-text-primary disabled:opacity-60 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
                receipt_long
              </span>
              <span>Save Orders GST CSV</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleLocalFileUpload}
              className="hidden"
              aria-label="Upload file to Google Drive"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingFile}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-on-primary font-body text-body-sm font-medium disabled:opacity-60 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                upload_file
              </span>
              <span>{uploadingFile ? 'Uploading...' : 'Upload File'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl w-full mx-auto px-6 py-8 flex flex-col gap-6">
        {/* Search, Filter & New Folder Toolbar */}
        <section className="bg-surface border border-border rounded-xl p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <form onSubmit={handleSearchSubmit} className="flex-1 flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[220px]">
              <span
                className="material-symbols-outlined text-text-secondary absolute left-3 top-1/2 -translate-y-1/2 text-[20px]"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={driveSearch}
                onChange={(e) => setDriveSearch(e.target.value)}
                placeholder="Search your Google Drive files..."
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-border bg-surface-dim font-body text-body-sm text-text-primary focus:outline-none focus:border-primary"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-on-primary font-body text-body-sm font-medium"
            >
              Search Drive
            </button>
            {appliedSearch && (
              <button
                type="button"
                onClick={() => {
                  setDriveSearch('');
                  setAppliedSearch('');
                }}
                className="px-3 py-2 rounded-lg border border-border bg-surface hover:bg-surface-container font-body text-body-sm text-text-secondary"
              >
                Clear
              </button>
            )}
          </form>

          <form onSubmit={handleCreateFolder} className="flex items-center gap-2">
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="New folder name..."
              className="w-48 px-3 py-2 rounded-lg border border-border bg-surface-dim font-body text-body-sm text-text-primary focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={creatingFolder || !newFolderName.trim()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-border bg-surface-container hover:bg-border/40 font-body text-body-sm font-medium text-text-primary disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                create_new_folder
              </span>
              <span>{creatingFolder ? 'Creating...' : 'Create Folder'}</span>
            </button>
          </form>
        </section>

        {/* Filter Bar + Refresh */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: 'All Files' },
                { id: 'folders', label: 'Folders' },
                { id: 'documents', label: 'Docs, Sheets & Invoices' },
                { id: 'media', label: 'Images & Media' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMimeFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg font-body text-body-sm font-medium transition-colors ${
                  mimeFilter === tab.id
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface border border-border text-text-secondary hover:text-text-primary'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => loadFiles()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-surface hover:bg-surface-container font-body text-body-sm text-text-primary disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              refresh
            </span>
            <span>Refresh</span>
          </button>
        </div>

        {/* Inline Error & Retry / Re-auth Banner */}
        {apiError && (
          <div className="bg-error/10 border border-error/30 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-error">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                error
              </span>
              <span className="font-body text-body-sm">{apiError}</span>
            </div>
            <div className="flex items-center gap-3">
              {needsReauth ? (
                <GoogleSignInButton
                  onClick={connectGoogleDrive}
                  disabled={isDriveSigningIn}
                  label="Reconnect Google Drive"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => loadFiles()}
                  className="px-3.5 py-1.5 rounded-lg bg-surface border border-border font-body text-body-sm font-medium text-text-primary hover:bg-surface-container"
                >
                  Retry
                </button>
              )}
            </div>
          </div>
        )}

        {/* Loading Skeletons */}
        {loading && files.length === 0 ? (
          <div className="bg-surface border border-border rounded-xl p-6 shadow-sm flex flex-col gap-3">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="h-14 rounded-lg bg-surface-container animate-pulse border border-border-subtle"
              />
            ))}
          </div>
        ) : files.length === 0 ? (
          /* Real Empty State */
          <div className="bg-surface border border-border rounded-xl p-12 text-center flex flex-col items-center gap-3 shadow-sm">
            <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center">
              <span className="material-symbols-outlined text-text-secondary text-headline-sm" aria-hidden="true">
                folder_off
              </span>
            </div>
            <h2 className="font-headline text-title-lg text-text-primary">
              No matching Google Drive files
            </h2>
            <p className="font-body text-body-sm text-text-secondary max-w-md">
              {appliedSearch
                ? `No files matched "${appliedSearch}". Try another search or clear the filter.`
                : 'Your selected Google Drive view has no files yet. Upload a file, create a folder, or save a marketplace CSV report above.'}
            </p>
          </div>
        ) : (
          /* Live Drive File Table */
          <div className="bg-surface border border-border rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-dim border-b border-border">
                  <tr>
                    <th className="px-6 py-3 font-label text-label-sm text-text-secondary">Name</th>
                    <th className="px-6 py-3 font-label text-label-sm text-text-secondary">Type</th>
                    <th className="px-6 py-3 font-label text-label-sm text-text-secondary">Size</th>
                    <th className="px-6 py-3 font-label text-label-sm text-text-secondary">
                      Last Modified
                    </th>
                    <th className="px-6 py-3 font-label text-label-sm text-text-secondary text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {files.map((file) => {
                    const isFolder = file.mimeType === 'application/vnd.google-apps.folder';
                    return (
                      <tr key={file.id} className="hover:bg-surface-dim transition-colors">
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-3">
                            <span
                              className={`material-symbols-outlined text-[22px] ${
                                isFolder ? 'text-accent' : 'text-primary'
                              }`}
                              aria-hidden="true"
                            >
                              {getFileIcon(file.mimeType)}
                            </span>
                            <span className="font-body text-body-sm font-medium text-text-primary">
                              {file.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-3.5 font-body text-body-sm text-text-secondary">
                          {getMimeLabel(file.mimeType)}
                        </td>
                        <td className="px-6 py-3.5 font-body text-body-sm text-text-secondary tabular-nums">
                          {formatBytes(file.size)}
                        </td>
                        <td className="px-6 py-3.5 font-body text-body-sm text-text-secondary tabular-nums">
                          {formatModifiedDate(file.modifiedTime)}
                        </td>
                        <td className="px-6 py-3.5">
                          <div className="flex items-center justify-end gap-2">
                            {!isFolder && (
                              <button
                                type="button"
                                onClick={() => handleDownload(file)}
                                className="px-2.5 py-1.5 rounded-lg border border-border bg-surface hover:bg-surface-container font-label text-label-sm text-text-primary"
                                title="Download file"
                              >
                                Download
                              </button>
                            )}
                            {file.webViewLink && (
                              <a
                                href={file.webViewLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2.5 py-1.5 rounded-lg border border-border bg-surface hover:bg-surface-container font-label text-label-sm text-primary"
                              >
                                Open
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setPendingRename({ file, newName: file.name })
                              }
                              className="px-2.5 py-1.5 rounded-lg border border-border bg-surface hover:bg-surface-container font-label text-label-sm text-text-primary"
                            >
                              Rename
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setPendingDelete({ file, permanent: false })
                              }
                              className="px-2.5 py-1.5 rounded-lg border border-error/30 bg-error/5 hover:bg-error/10 font-label text-label-sm text-error"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {nextPageToken && (
              <div className="p-4 border-t border-border-subtle flex justify-center">
                <button
                  type="button"
                  onClick={() => loadFiles({ append: true, pageToken: nextPageToken })}
                  disabled={loading}
                  className="px-5 py-2 rounded-lg border border-border bg-surface-container hover:bg-border/40 font-body text-body-sm font-medium text-text-primary disabled:opacity-50"
                >
                  {loading ? 'Loading more...' : 'Load More Files'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Explicit Confirmation Modal: Rename / Update File */}
      {pendingRename && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-neutral/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drive-rename-title"
        >
          <div className="bg-surface border border-border rounded-xl max-w-md w-full p-6 shadow-xl flex flex-col gap-4">
            <h2 id="drive-rename-title" className="font-headline text-title-lg text-text-primary">
              Confirm File Rename
            </h2>
            <p className="font-body text-body-sm text-text-secondary">
              Update the name of <strong className="text-text-primary">{pendingRename.file.name}</strong> in
              your Google Drive?
            </p>
            <input
              type="text"
              value={pendingRename.newName}
              onChange={(e) =>
                setPendingRename({ ...pendingRename, newName: e.target.value })
              }
              aria-label="New file name"
              className="w-full px-3.5 py-2 rounded-lg border border-border bg-surface-dim font-body text-body-sm text-text-primary focus:outline-none focus:border-primary"
            />
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPendingRename(null)}
                disabled={mutating}
                className="px-4 py-2 rounded-lg border border-border bg-surface hover:bg-surface-container font-body text-body-sm text-text-primary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmRename}
                disabled={mutating || !pendingRename.newName.trim()}
                className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-on-primary font-body text-body-sm font-medium disabled:opacity-50"
              >
                {mutating ? 'Updating...' : 'Confirm Rename'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Explicit Confirmation Modal: Delete / Move to Trash */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-neutral/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drive-delete-title"
        >
          <div className="bg-surface border border-border rounded-xl max-w-md w-full p-6 shadow-xl flex flex-col gap-4">
            <div className="flex items-center gap-3 text-error">
              <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                delete_forever
              </span>
              <h2 id="drive-delete-title" className="font-headline text-title-lg text-text-primary">
                Confirm Google Drive Removal
              </h2>
            </div>
            <p className="font-body text-body-sm text-text-secondary">
              Are you sure you want to {pendingDelete.permanent ? 'permanently delete' : 'move to trash'}{' '}
              <strong className="text-text-primary">&ldquo;{pendingDelete.file.name}&rdquo;</strong> in
              your Google Drive?
            </p>
            <label className="flex items-center gap-2 font-body text-body-sm text-text-secondary cursor-pointer">
              <input
                type="checkbox"
                checked={pendingDelete.permanent}
                onChange={(e) =>
                  setPendingDelete({ ...pendingDelete, permanent: e.target.checked })
                }
                className="rounded border-border text-error focus:ring-error"
              />
              <span>Permanently delete instead of moving to Trash (cannot be undone)</span>
            </label>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                disabled={mutating}
                className="px-4 py-2 rounded-lg border border-border bg-surface hover:bg-surface-container font-body text-body-sm text-text-primary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={mutating}
                className="px-4 py-2 rounded-lg bg-error hover:bg-error/90 text-on-primary font-body text-body-sm font-medium disabled:opacity-50"
              >
                {mutating
                  ? 'Removing...'
                  : pendingDelete.permanent
                  ? 'Delete Permanently'
                  : 'Move to Trash'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
