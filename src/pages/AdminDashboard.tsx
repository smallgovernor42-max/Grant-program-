import {useCallback, useEffect, useState} from 'react';
import {
  AlertCircle,
  Download,
  FileText,
  Lock,
  LogOut,
  Menu,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  downloadAdminCsv,
  downloadAdminDocument,
  fetchAdminApplications,
  fetchAdminAuthStatus,
  loginAdminPassword,
  logoutAdminSession,
  setupAdminPassword,
  updateAdminApplicationStatus,
  type AdminAuthStatus,
} from '../services/portalApi';
import {
  PORTAL_INTERNAL_STATUSES,
  type AdminApplicationRecord,
  type PortalInternalStatus,
} from '../types/portal';

interface AdminDashboardProps {
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
  onOpenMobileNav: () => void;
}

function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(amount);
}

export function AdminDashboard({
  adminToken,
  onSetAdminToken,
  onOpenMobileNav,
}: AdminDashboardProps) {
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [submittingAuth, setSubmittingAuth] = useState(false);

  const [applications, setApplications] = useState<AdminApplicationRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | PortalInternalStatus>('All');
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);

  const [newStatus, setNewStatus] = useState<PortalInternalStatus>('Under Review');
  const [statusNote, setStatusNote] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const loadApplications = useCallback(async (token: string) => {
    setDataLoading(true);
    setDataError(null);
    try {
      const list = await fetchAdminApplications(token);
      setApplications(list);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Unable to load applications.');
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    setAuthLoading(true);
    fetchAdminAuthStatus(adminToken)
      .then((status) => {
        if (!active) return;
        setAuthStatus(status);
        if (status.authenticated && adminToken) {
          void loadApplications(adminToken);
        } else if (!status.authenticated && adminToken) {
          onSetAdminToken(null);
        }
      })
      .catch((err) => {
        if (!active) return;
        setAuthError(err instanceof Error ? err.message : 'Unable to check auth status.');
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, [adminToken, loadApplications, onSetAdminToken]);

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passwordInput.length < 8) {
      setAuthError('Choose a password of at least 8 characters.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }
    setSubmittingAuth(true);
    try {
      const token = await setupAdminPassword(passwordInput);
      onSetAdminToken(token);
      setPasswordInput('');
      setConfirmPasswordInput('');
      setAuthStatus({
        envConfigured: false,
        hasSetupPassword: true,
        requiresSetup: false,
        authenticated: true,
      });
      await loadApplications(token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Setup failed.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSubmittingAuth(true);
    try {
      const token = await loginAdminPassword(passwordInput);
      onSetAdminToken(token);
      setPasswordInput('');
      setAuthStatus((prev) =>
        prev ? {...prev, authenticated: true} : {envConfigured: false, hasSetupPassword: true, requiresSetup: false, authenticated: true}
      );
      await loadApplications(token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleLogout = async () => {
    if (adminToken) {
      try {
        await logoutAdminSession(adminToken);
      } catch {
        // Ignore network errors on logout
      }
    }
    onSetAdminToken(null);
    setApplications([]);
    setSelectedAppId(null);
  };

  const selectedApp = applications.find((a) => a.id === selectedAppId) ?? null;

  useEffect(() => {
    if (selectedApp) {
      setNewStatus(selectedApp.status);
      setStatusNote('');
    }
  }, [selectedApp]);

  const handleSaveStatus = async () => {
    if (!adminToken || !selectedApp) return;
    setUpdatingStatus(true);
    setDataError(null);
    try {
      await updateAdminApplicationStatus(adminToken, selectedApp.id, newStatus, statusNote);
      await loadApplications(adminToken);
      setStatusNote('');
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to update status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const filteredApps = applications.filter((app) => {
    if (statusFilter !== 'All' && app.status !== statusFilter) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      app.id.toLowerCase().includes(q) ||
      app.applicant.fullName.toLowerCase().includes(q) ||
      app.applicant.organization.toLowerCase().includes(q) ||
      app.opportunity.projectTitle.toLowerCase().includes(q) ||
      app.opportunity.opportunityNumber.toLowerCase().includes(q)
    );
  });

  const underReviewCount = applications.filter((a) => a.status === 'Under Review').length;
  const needsInfoCount = applications.filter((a) => a.status === 'Needs Information').length;
  const completedCount = applications.filter((a) => a.status === 'Completed').length;

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 overflow-y-auto gc-scroll">
      <header className="h-16 px-4 sm:px-6 bg-white border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
            className="min-[760px]:hidden inline-flex items-center justify-center h-11 w-11 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-slate-900 leading-tight truncate">
              Admin Dashboard
            </h1>
            <p className="text-xs text-slate-500 truncate">
              Protected portal review & permitted metadata export
            </p>
          </div>
        </div>

        {adminToken && authStatus?.authenticated && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => downloadAdminCsv(adminToken).catch((e) => setDataError(e.message))}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </header>

      <main className="p-4 sm:p-6 max-w-6xl w-full mx-auto space-y-6">
        {authLoading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Verifying administrator session...
          </div>
        ) : !adminToken || !authStatus?.authenticated ? (
          <div className="max-w-md mx-auto mt-6 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-[#0F2942] text-white flex items-center justify-center shrink-0">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {authStatus?.requiresSetup
                    ? 'Initialize Administrator Password'
                    : 'Administrator Sign-In'}
                </h2>
                <p className="text-xs text-slate-500">
                  {authStatus?.requiresSetup
                    ? 'First-run setup: set the initial password to secure this portal.'
                    : 'Enter your portal administrator password to review submissions.'}
                </p>
              </div>
            </div>

            {authError && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 flex items-start gap-2"
              >
                <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <form
              onSubmit={authStatus?.requiresSetup ? handleSetup : handleLogin}
              className="space-y-4"
            >
              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-slate-700"
                >
                  {authStatus?.requiresSetup ? 'New Administrator Password (min 8 chars)' : 'Password'}
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  autoComplete={authStatus?.requiresSetup ? 'new-password' : 'current-password'}
                  className="mt-1.5 w-full h-11 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              {authStatus?.requiresSetup && (
                <div>
                  <label
                    htmlFor="admin-password-confirm"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="admin-password-confirm"
                    type="password"
                    required
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    autoComplete="new-password"
                    className="mt-1.5 w-full h-11 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submittingAuth}
                className="w-full h-11 rounded-lg bg-[#0F2942] text-white text-sm font-semibold hover:bg-[#163859] disabled:opacity-50"
              >
                {submittingAuth
                  ? 'Verifying...'
                  : authStatus?.requiresSetup
                    ? 'Save Admin Password & Enter'
                    : 'Sign In to Dashboard'}
              </button>
            </form>

            <p className="text-[11px] text-slate-500 flex items-start gap-1.5">
              <ShieldCheck className="h-4 w-4 text-slate-400 shrink-0" />
              <span>
                Session tokens are verified on the server and stored only in active memory.
              </span>
            </p>
          </div>
        ) : (
          <>
            {/* Summary Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs text-slate-500">Total Applications</p>
                <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
                  {applications.length}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs text-slate-500">Under Review</p>
                <p className="mt-1 text-2xl font-bold text-blue-700 tabular-nums">
                  {underReviewCount}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs text-slate-500">Needs Information</p>
                <p className="mt-1 text-2xl font-bold text-amber-700 tabular-nums">
                  {needsInfoCount}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs text-slate-500">Completed</p>
                <p className="mt-1 text-2xl font-bold text-emerald-700 tabular-nums">
                  {completedCount}
                </p>
              </div>
            </div>

            {dataError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 flex items-center justify-between gap-2"
              >
                <span>{dataError}</span>
                <button
                  type="button"
                  onClick={() => setDataError(null)}
                  aria-label="Dismiss error"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Search & Filter */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ID, applicant, organization, or project..."
                  aria-label="Search applications"
                  className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filter by status"
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as 'All' | PortalInternalStatus)
                  }
                  className="h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
                >
                  <option value="All">All Statuses</option>
                  {PORTAL_INTERNAL_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => loadApplications(adminToken)}
                  className="inline-flex items-center gap-1.5 h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${dataLoading ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
              </div>
            </div>

            {/* Responsive Table (Desktop) & Cards (Mobile) */}
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              {filteredApps.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  No applications match your current search or filter.
                </div>
              ) : (
                <>
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                          <th className="py-3 px-4">ID & Date</th>
                          <th className="py-3 px-4">Applicant & Org</th>
                          <th className="py-3 px-4">Project & Opportunity</th>
                          <th className="py-3 px-4 text-right">Budget</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 text-xs">
                        {filteredApps.map((app) => (
                          <tr key={app.id} className="hover:bg-slate-50/70">
                            <td className="py-3 px-4">
                              <p className="font-mono font-semibold text-slate-900">{app.id}</p>
                              <p className="text-slate-500 tabular-nums">
                                {new Date(app.submittedAt).toLocaleDateString()}
                              </p>
                            </td>
                            <td className="py-3 px-4">
                              <p className="font-semibold text-slate-900">
                                {app.applicant.fullName}
                              </p>
                              <p className="text-slate-500">{app.applicant.organization}</p>
                            </td>
                            <td className="py-3 px-4 max-w-xs">
                              <p className="font-medium text-slate-900 truncate">
                                {app.opportunity.projectTitle}
                              </p>
                              <p className="text-slate-500 truncate">
                                {app.opportunity.opportunityNumber} · {app.documents.length} doc(s)
                              </p>
                            </td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900">
                              {formatUsd(app.budget.total)}
                            </td>
                            <td className="py-3 px-4">
                              <span className="font-semibold text-blue-700">{app.status}</span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => setSelectedAppId(app.id)}
                                className="px-3 py-1.5 rounded-lg bg-[#0F2942] text-white font-semibold hover:bg-[#163859]"
                              >
                                Inspect
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Card List */}
                  <div className="md:hidden divide-y divide-slate-200">
                    {filteredApps.map((app) => (
                      <div key={app.id} className="p-4 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-mono text-xs font-bold text-slate-900">{app.id}</p>
                            <p className="text-sm font-semibold text-slate-900">
                              {app.opportunity.projectTitle}
                            </p>
                          </div>
                          <span className="text-xs font-semibold text-blue-700">{app.status}</span>
                        </div>
                        <p className="text-xs text-slate-600">
                          {app.applicant.fullName} · {app.applicant.organization}
                        </p>
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-xs font-mono tabular-nums text-slate-700">
                            {formatUsd(app.budget.total)} · {app.documents.length} doc(s)
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedAppId(app.id)}
                            className="px-3 py-1.5 rounded-lg bg-[#0F2942] text-white text-xs font-semibold"
                          >
                            Inspect
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </main>

      {/* Application Detail Modal */}
      {selectedApp && adminToken && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Inspect ${selectedApp.id}`}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/50"
        >
          <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-mono text-slate-500">{selectedApp.id}</p>
                <h3 className="text-base font-bold text-slate-900 truncate">
                  {selectedApp.opportunity.projectTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAppId(null)}
                aria-label="Close application details"
                className="h-9 w-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto gc-scroll p-5 space-y-5 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-slate-200 p-4 space-y-1">
                  <h4 className="text-xs font-bold text-slate-900">Applicant Details</h4>
                  <p className="font-semibold">{selectedApp.applicant.fullName}</p>
                  <p className="text-slate-600">{selectedApp.applicant.role}</p>
                  <p className="text-slate-600">{selectedApp.applicant.email}</p>
                  <p className="text-slate-600">{selectedApp.applicant.phone}</p>
                  <p className="text-slate-600">
                    {selectedApp.applicant.state}, {selectedApp.applicant.country}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 p-4 space-y-1">
                  <h4 className="text-xs font-bold text-slate-900">Organization & Readiness</h4>
                  <p className="font-semibold">{selectedApp.applicant.organization}</p>
                  <p className="text-slate-600">{selectedApp.applicant.organizationType}</p>
                  <p className="text-slate-600">
                    PI: {selectedApp.organization.principalInvestigator}
                  </p>
                  <p className="text-slate-600">
                    UEI: {selectedApp.organization.uei || 'Not provided'} · SAM:{' '}
                    {selectedApp.organization.samStatus}
                  </p>
                  {selectedApp.organization.website && (
                    <p className="text-slate-600 truncate">{selectedApp.organization.website}</p>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                <h4 className="text-xs font-bold text-slate-900">
                  Opportunity & Project Information
                </h4>
                <p className="text-slate-700">
                  <strong>{selectedApp.opportunity.opportunityTitle}</strong> (
                  {selectedApp.opportunity.opportunityNumber}) · Research Area:{' '}
                  {selectedApp.opportunity.researchArea}
                </p>
                <p className="text-slate-700">
                  <strong>Summary:</strong> {selectedApp.project.summary}
                </p>
                <p className="text-slate-700">
                  <strong>Problem:</strong> {selectedApp.project.problem}
                </p>
                <p className="text-slate-700">
                  <strong>Objectives:</strong> {selectedApp.project.objectives}
                </p>
                <p className="text-slate-700">
                  <strong>Methodology:</strong> {selectedApp.project.methodology}
                </p>
                <p className="text-slate-700">
                  <strong>Expected Outcomes:</strong> {selectedApp.project.expectedOutcomes}
                </p>
                <p className="text-slate-700">
                  <strong>Broader Impacts:</strong> {selectedApp.project.broaderImpacts}
                </p>
                <p className="text-slate-700">
                  <strong>Timeline:</strong> {selectedApp.project.timeline}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-900">Budget Breakdown</h4>
                  <span className="font-mono font-bold tabular-nums text-[#0F2942]">
                    Total: {formatUsd(selectedApp.budget.total)}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-mono tabular-nums text-slate-700">
                  <span>Personnel: {formatUsd(selectedApp.budget.personnel)}</span>
                  <span>Equipment: {formatUsd(selectedApp.budget.equipment)}</span>
                  <span>Travel: {formatUsd(selectedApp.budget.travel)}</span>
                  <span>Materials: {formatUsd(selectedApp.budget.materials)}</span>
                  <span>Research: {formatUsd(selectedApp.budget.researchCosts)}</span>
                  <span>Other: {formatUsd(selectedApp.budget.other)}</span>
                </div>
                <p className="text-xs text-slate-600 pt-1">
                  <strong>Justification:</strong> {selectedApp.budget.justification}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                <h4 className="text-xs font-bold text-slate-900">
                  Uploaded Documents ({selectedApp.documents.length})
                </h4>
                {selectedApp.documents.length === 0 ? (
                  <p className="text-xs text-slate-500">No documents attached.</p>
                ) : (
                  <ul className="space-y-2">
                    {selectedApp.documents.map((doc) => (
                      <li
                        key={doc.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <FileText className="h-4 w-4 text-blue-600 shrink-0" />
                          <span className="truncate font-medium">{doc.originalName}</span>
                          <span className="text-slate-500 tabular-nums shrink-0">
                            {Math.max(1, Math.round(doc.sizeBytes / 1024))} KB
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            downloadAdminDocument(
                              adminToken,
                              selectedApp.id,
                              doc.id,
                              doc.originalName
                            ).catch((e) => setDataError(e.message))
                          }
                          className="text-blue-700 font-semibold hover:underline shrink-0"
                        >
                          Download
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Status Update & History */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <h4 className="text-xs font-bold text-slate-900">
                  Update Internal Portal Status
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    aria-label="New internal status"
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as PortalInternalStatus)}
                    className="h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-900"
                  >
                    {PORTAL_INTERNAL_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Reviewer note for status history..."
                    aria-label="Reviewer status note"
                    className="sm:col-span-2 h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-900"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={updatingStatus}
                    onClick={handleSaveStatus}
                    className="px-4 py-2 rounded-lg bg-[#0F2942] text-white text-xs font-semibold hover:bg-[#163859] disabled:opacity-50"
                  >
                    {updatingStatus ? 'Saving...' : 'Update Status'}
                  </button>
                </div>

                <div className="pt-2 border-t border-slate-200 space-y-2">
                  <h5 className="text-xs font-semibold text-slate-700">Status History</h5>
                  {selectedApp.statusHistory.map((h, i) => (
                    <div
                      key={i}
                      className="flex items-start justify-between gap-2 text-xs text-slate-600"
                    >
                      <span>
                        <strong className="text-slate-900">{h.status}</strong> — {h.note}
                      </span>
                      <span className="tabular-nums shrink-0 text-slate-500">
                        {new Date(h.changedAt).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
