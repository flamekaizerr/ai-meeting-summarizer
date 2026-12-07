import { Link } from "react-router-dom";

import StatusBadge from "./StatusBadge";

function formatDate(dateValue) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(dateValue));
}

function Dashboard({ meetings, isLoading, isPolling = false, error, onRefresh }) {
  return (
    <section className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-center justify-between gap-4 border-b border-[#E5E7EB] px-5 py-4">
        <div className="flex items-baseline gap-2.5">
          <h2 className="text-lg font-semibold tracking-[-0.02em] text-[#1F2328]">Meetings</h2>
          {!isLoading && (
            <span className="font-mono text-xs tabular-nums text-[#57606A]">{meetings.length}</span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {isPolling && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0071E3]">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#0071E3]" />
              Live updating
            </span>
          )}
          <button
            className="rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#1F2328] transition-colors duration-150 ease-out hover:border-[#0071E3]/40 hover:bg-[#F0F7FF] hover:text-[#0071E3] active:scale-[0.98]"
            onClick={onRefresh}
            type="button"
          >
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="border-b border-[#E5E7EB] bg-[#FEF2F2] px-5 py-3 text-sm text-[#991B1B]" role="alert">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="divide-y divide-[#E5E7EB]" aria-busy="true">
          <p className="sr-only">Loading meetings...</p>
          {Array.from({ length: 4 }).map((_, index) => (
            <div className="flex items-center justify-between gap-4 px-5 py-4" key={index}>
              <div className="space-y-2">
                <div className="h-4 w-48 rounded bg-[#F4F3F1]" />
                <div className="h-3 w-32 rounded bg-[#F4F3F1]" />
              </div>
              <div className="h-5 w-20 rounded-md bg-[#F4F3F1]" />
            </div>
          ))}
        </div>
      ) : meetings.length === 0 ? (
        <div className="px-5 py-10 text-left">
          <p className="text-sm font-medium text-[#1F2328]">No meetings recorded yet</p>
          <p className="mt-1 text-sm text-[#57606A]">
            Upload an audio recording on the left to start transcription and summarization.
          </p>
        </div>
      ) : (
        <div>
          <div className="hidden grid-cols-[minmax(0,1fr)_104px_150px_76px] items-center gap-4 border-b border-[#E5E7EB] bg-[#F4F3F1] px-5 py-2.5 text-xs font-medium text-[#57606A] sm:grid">
            <span>Meeting</span>
            <span>Status</span>
            <span>Created</span>
            <span className="text-right">Size</span>
          </div>

          <div className="divide-y divide-[#E5E7EB]">
            {meetings.map((meeting) => (
              <Link
                className="group grid grid-cols-1 gap-2 px-5 py-3.5 transition-colors duration-150 ease-out hover:bg-[#F0F7FF]/50 sm:grid-cols-[minmax(0,1fr)_104px_150px_76px] sm:items-center sm:gap-4"
                key={meeting.id}
                to={`/meetings/${meeting.id}`}
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-3 sm:block">
                    <h3 className="truncate text-sm font-medium text-[#1F2328] transition-colors duration-150 ease-out group-hover:text-[#0071E3]">
                      {meeting.title}
                    </h3>
                    <div className="sm:hidden">
                      <StatusBadge status={meeting.status} />
                    </div>
                  </div>
                  <p className="mt-0.5 truncate font-mono text-xs text-[#57606A]">
                    {meeting.original_filename || meeting.audio_filename || "Audio file"}
                  </p>
                  {meeting.summary && (
                    <p className="mt-1 line-clamp-1 text-xs leading-5 text-[#57606A]">{meeting.summary}</p>
                  )}
                </div>

                <div className="hidden sm:block">
                  <StatusBadge status={meeting.status} />
                </div>

                <div className="flex items-center justify-between gap-3 sm:contents">
                  <span className="font-mono text-xs tabular-nums text-[#57606A]">
                    {formatDate(meeting.created_at)}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-[#57606A] sm:text-right">
                    {meeting.audio_size_bytes ? `${(meeting.audio_size_bytes / 1024 / 1024).toFixed(2)} MB` : "—"}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default Dashboard;
