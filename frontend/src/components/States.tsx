import { AlertCircle, Inbox, Loader2 } from "lucide-react";

export function LoadingState({ message = "Analyzing article text..." }: { message?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center rounded-2xl border border-[#20364A] bg-[#0D1B2A] p-8 text-center"
    >
      <Loader2 className="h-7 w-7 animate-spin text-[#25C7E8]" aria-hidden="true" />
      <p className="mt-3 text-sm font-medium text-[#F4F7FB]">{message}</p>
    </div>
  );
}

export function ErrorState({
  title = "Analysis Failed",
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-[#E16A6A]/40 bg-[#E16A6A]/10 p-5 text-sm text-[#F4F7FB]"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#E16A6A]" aria-hidden="true" />
        <div className="flex-1">
          <h3 className="font-semibold text-[#F4F7FB]">{title}</h3>
          <p className="mt-1 text-[#9AABBD]">{message}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 rounded-lg border border-[#20364A] bg-[#0D1B2A] px-3 py-1.5 text-xs font-medium text-[#F4F7FB] hover:border-[#25C7E8]"
            >
              Try Again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function EmptyState({
  message,
  actionLabel,
  onAction,
}: {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#20364A] bg-[#0D1B2A] p-10 text-center">
      <Inbox className="h-8 w-8 text-[#9AABBD]" aria-hidden="true" />
      <p className="mt-3 max-w-md text-sm text-[#9AABBD]">{message}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 rounded-xl bg-[#25C7E8] px-4 py-2 text-sm font-semibold text-[#07111F] hover:bg-[#49d3ef]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
