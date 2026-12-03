import type {
  AdminApplicationRecord,
  ApplicationFormState,
  PortalInternalStatus,
  StatusLookupResult,
  SubmissionConfirmation,
} from '../types/portal';

let cachedCsrfToken: string | null = null;

async function getCsrfToken(forceRefresh = false): Promise<string> {
  if (cachedCsrfToken && !forceRefresh) return cachedCsrfToken;
  const res = await fetch('/api/csrf-token');
  const data = (await res.json().catch(() => ({}))) as {csrfToken?: string};
  if (!res.ok || !data.csrfToken) {
    throw new Error('Unable to obtain security verification token.');
  }
  cachedCsrfToken = data.csrfToken;
  return cachedCsrfToken;
}

async function postWithCsrf<T>(
  url: string,
  body: unknown,
  authToken?: string | null
): Promise<T> {
  let token = await getCsrfToken();

  const makeRequest = async (csrf: string) => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Requested-With': 'GrantConnect-Portal',
      'X-CSRF-Token': csrf,
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    return fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });
  };

  let res = await makeRequest(token);
  if (res.status === 403) {
    token = await getCsrfToken(true);
    res = await makeRequest(token);
  }

  const data = (await res.json().catch(() => ({}))) as T & {error?: string};
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status}).`);
  }
  return data;
}

export async function submitApplicationAssistance(
  form: ApplicationFormState
): Promise<SubmissionConfirmation> {
  return postWithCsrf<SubmissionConfirmation>('/api/applications', form);
}

export async function lookupApplicationStatus(
  applicationId: string,
  email: string
): Promise<StatusLookupResult> {
  const res = await fetch('/api/applications/lookup', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({applicationId, email}),
  });
  const data = (await res.json().catch(() => ({}))) as {
    application?: StatusLookupResult;
    error?: string;
  };
  if (!res.ok || !data.application) {
    throw new Error(data.error || 'Application record not found.');
  }
  return data.application;
}

export interface AdminAuthStatus {
  envConfigured: boolean;
  hasSetupPassword: boolean;
  requiresSetup: boolean;
  authenticated: boolean;
}

export interface IntegrationsStatusResponse {
  database: {
    activeEngine: string;
    label: string;
    connected: boolean;
    postgresqlConfigured: boolean;
    missingEnvForProduction: string[];
  };
  fileStorage: {
    activeBackend: string;
    label: string;
    connected: boolean;
    cloudStorageConfigured: boolean;
    missingEnvForProduction: string[];
  };
  email: {
    configured: boolean;
    provider: string | null;
    requiredEnvVars: string[];
  };
  ai: {
    configured: boolean;
    model: string;
    endpoint: string;
    requiredEnvVars: string[];
  };
  publicAuth: {
    enabled: boolean;
    mode: string;
  };
  adminAuth: {
    configured: boolean;
    mode: string;
  };
}

export async function fetchIntegrationsStatus(): Promise<IntegrationsStatusResponse> {
  const res = await fetch('/api/integrations-status');
  const data = (await res.json().catch(() => ({}))) as IntegrationsStatusResponse & {error?: string};
  if (!res.ok) {
    throw new Error(data.error || 'Unable to retrieve integration status.');
  }
  return data;
}

export async function fetchAdminAuthStatus(
  authToken?: string | null
): Promise<AdminAuthStatus> {
  const headers: Record<string, string> = {};
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }
  const res = await fetch('/api/admin/auth-status', {headers});
  const data = (await res.json().catch(() => ({}))) as AdminAuthStatus & {error?: string};
  if (!res.ok) {
    throw new Error(data.error || 'Unable to verify administrator status.');
  }
  return data;
}

export async function setupAdminPassword(password: string): Promise<string> {
  const data = await postWithCsrf<{token: string}>('/api/admin/setup', {password});
  return data.token;
}

export async function loginAdminPassword(password: string): Promise<string> {
  const data = await postWithCsrf<{token: string}>('/api/admin/login', {password});
  return data.token;
}

export async function logoutAdminSession(authToken: string): Promise<void> {
  await postWithCsrf('/api/admin/logout', {}, authToken);
}

export async function fetchAdminApplications(
  authToken: string
): Promise<AdminApplicationRecord[]> {
  const res = await fetch('/api/admin/applications', {
    headers: {Authorization: `Bearer ${authToken}`},
  });
  const data = (await res.json().catch(() => ({}))) as {
    applications?: AdminApplicationRecord[];
    error?: string;
  };
  if (!res.ok || !data.applications) {
    throw new Error(data.error || 'Unable to load applications.');
  }
  return data.applications;
}

export async function updateAdminApplicationStatus(
  authToken: string,
  applicationId: string,
  status: PortalInternalStatus,
  note: string
): Promise<void> {
  let token = await getCsrfToken();
  const makePatch = (csrf: string) =>
    fetch(`/api/admin/applications/${encodeURIComponent(applicationId)}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'GrantConnect-Portal',
        'X-CSRF-Token': csrf,
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({status, note}),
    });

  let res = await makePatch(token);
  if (res.status === 403) {
    token = await getCsrfToken(true);
    res = await makePatch(token);
  }
  const data = (await res.json().catch(() => ({}))) as {error?: string};
  if (!res.ok) {
    throw new Error(data.error || 'Failed to update status.');
  }
}

export async function downloadAdminCsv(authToken: string): Promise<void> {
  const res = await fetch('/api/admin/applications/export.csv', {
    headers: {Authorization: `Bearer ${authToken}`},
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as {error?: string};
    throw new Error(data.error || 'Failed to export CSV.');
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'grantconnect-portal-metadata.csv';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export async function downloadAdminDocument(
  authToken: string,
  applicationId: string,
  docId: string,
  originalName: string
): Promise<void> {
  const res = await fetch(
    `/api/admin/applications/${encodeURIComponent(applicationId)}/documents/${encodeURIComponent(docId)}`,
    {headers: {Authorization: `Bearer ${authToken}`}}
  );
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as {error?: string};
    throw new Error(data.error || 'Unable to download document.');
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = originalName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
