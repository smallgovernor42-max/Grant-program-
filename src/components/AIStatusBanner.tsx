import {AlertCircle, Bot, Loader2, Sparkles, X} from 'lucide-react';

interface AIStatusBannerProps {
  applicantName: string;
  isLoading: boolean;
  error: string | null;
  onDismissError: () => void;
  onRunChecklist: () => void;
  onDraftReply: () => void;
}

export function AIStatusBanner({
  applicantName,
  isLoading,
  error,
  onDismissError,
  onRunChecklist,
  onDraftReply,
}: AIStatusBannerProps) {
  return (
    <div className="border-b border-slate-200 bg-slate-50/90 px-3 sm:px-4 py-2 shrink-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="h-6 w-6 rounded-md bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
            {isLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Bot className="h-3.5 w-3.5" />
            )}
          </div>
          <p className="text-xs text-slate-700 truncate">
            <span className="font-semibold text-slate-900">AI Assistant</span>
            <span aria-hidden="true"> · </span>
            <span>
              {isLoading
                ? `Reviewing ${applicantName}'s progress...`
                : 'Ready to inspect missing steps or draft guidance'}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={isLoading}
            onClick={onRunChecklist}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"
          >
            <Sparkles className="h-3 w-3 text-blue-600" />
            <span>Missing Checklist</span>
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={onDraftReply}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"
          >
            <span>Draft Admin Reply</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-2 flex items-start justify-between gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={onDismissError}
            aria-label="Dismiss AI error"
            className="text-red-500 hover:text-red-800"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
