import { DriveFileItem } from '../types';

export class DriveApiError extends Error {
  public readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'DriveApiError';
    this.status = status;
  }
}

async function parseDriveResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `Google Drive request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.error?.message) {
        message = String(data.error.message);
      }
    } catch {
      // keep default message
    }
    throw new DriveApiError(message, res.status);
  }
  if (res.status === 204) {
    return {} as T;
  }
  return (await res.json()) as T;
}

export type DriveMimeFilter = 'all' | 'folders' | 'documents' | 'media';

export async function listDriveFiles(params: {
  accessToken: string;
  searchQuery?: string;
  mimeFilter?: DriveMimeFilter;
  pageToken?: string;
}): Promise<{ files: DriveFileItem[]; nextPageToken?: string }> {
  const clauses: string[] = ['trashed = false'];

  if (params.searchQuery && params.searchQuery.trim()) {
    const escaped = params.searchQuery.trim().replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    clauses.push(`name contains '${escaped}'`);
  }

  if (params.mimeFilter === 'folders') {
    clauses.push(`mimeType = 'application/vnd.google-apps.folder'`);
  } else if (params.mimeFilter === 'documents') {
    clauses.push(
      `(mimeType = 'application/vnd.google-apps.document' or mimeType = 'application/vnd.google-apps.spreadsheet' or mimeType = 'application/vnd.google-apps.presentation' or mimeType = 'application/pdf' or mimeType = 'text/csv' or mimeType = 'text/plain')`
    );
  } else if (params.mimeFilter === 'media') {
    clauses.push(`(mimeType contains 'image/' or mimeType contains 'video/')`);
  }

  const url = new URL('https://www.googleapis.com/drive/v3/files');
  url.searchParams.set('q', clauses.join(' and '));
  url.searchParams.set('pageSize', '24');
  url.searchParams.set('orderBy', 'folder,modifiedTime desc');
  url.searchParams.set(
    'fields',
    'nextPageToken,files(id,name,mimeType,size,modifiedTime,webViewLink,iconLink,parents,trashed)'
  );
  if (params.pageToken) {
    url.searchParams.set('pageToken', params.pageToken);
  }

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${params.accessToken}`,
    },
  });
  const data = await parseDriveResponse<{ files?: DriveFileItem[]; nextPageToken?: string }>(res);
  return {
    files: data.files || [],
    nextPageToken: data.nextPageToken,
  };
}

export async function createDriveFolder(params: {
  accessToken: string;
  name: string;
}): Promise<DriveFileItem> {
  const res = await fetch(
    'https://www.googleapis.com/drive/v3/files?fields=id,name,mimeType,size,modifiedTime,webViewLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: params.name.trim(),
        mimeType: 'application/vnd.google-apps.folder',
      }),
    }
  );
  return parseDriveResponse<DriveFileItem>(res);
}

export async function uploadFileToDrive(params: {
  accessToken: string;
  fileName: string;
  content: Blob | string;
  mimeType: string;
}): Promise<DriveFileItem> {
  const metadata = {
    name: params.fileName.trim(),
    mimeType: params.mimeType || 'application/octet-stream',
  };

  const fileBlob =
    typeof params.content === 'string'
      ? new Blob([params.content], { type: params.mimeType || 'text/plain;charset=utf-8' })
      : params.content;

  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('file', fileBlob);

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,size,modifiedTime,webViewLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.accessToken}`,
      },
      body: form,
    }
  );
  return parseDriveResponse<DriveFileItem>(res);
}

export async function renameDriveFile(params: {
  accessToken: string;
  fileId: string;
  newName: string;
}): Promise<DriveFileItem> {
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(params.fileId)}?fields=id,name,mimeType,size,modifiedTime,webViewLink`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${params.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: params.newName.trim(),
      }),
    }
  );
  return parseDriveResponse<DriveFileItem>(res);
}

export async function deleteDriveFile(params: {
  accessToken: string;
  fileId: string;
  permanent?: boolean;
}): Promise<void> {
  if (params.permanent) {
    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(params.fileId)}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${params.accessToken}`,
        },
      }
    );
    await parseDriveResponse<Record<string, never>>(res);
    return;
  }

  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(params.fileId)}`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${params.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ trashed: true }),
    }
  );
  await parseDriveResponse<DriveFileItem>(res);
}

export async function downloadDriveFile(params: {
  accessToken: string;
  file: DriveFileItem;
}): Promise<void> {
  const { accessToken, file } = params;
  let fetchUrl = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}?alt=media`;
  let fileName = file.name;

  if (file.mimeType === 'application/vnd.google-apps.document') {
    fetchUrl = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}/export?mimeType=application/pdf`;
    if (!fileName.endsWith('.pdf')) fileName = `${fileName}.pdf`;
  } else if (file.mimeType === 'application/vnd.google-apps.spreadsheet') {
    fetchUrl = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}/export?mimeType=text/csv`;
    if (!fileName.endsWith('.csv')) fileName = `${fileName}.csv`;
  } else if (file.mimeType === 'application/vnd.google-apps.presentation') {
    fetchUrl = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}/export?mimeType=application/pdf`;
    if (!fileName.endsWith('.pdf')) fileName = `${fileName}.pdf`;
  }

  const res = await fetch(fetchUrl, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!res.ok) {
    throw new DriveApiError(`Unable to download "${file.name}" (${res.status})`, res.status);
  }

  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(objectUrl);
}
