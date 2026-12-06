import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";

import ActionItemsPanel from "../components/ActionItemsPanel";
import AudioPlayer from "../components/AudioPlayer";
import LoadingCard from "../components/LoadingCard";
import StatusBadge from "../components/StatusBadge";
import SummaryPanel from "../components/SummaryPanel";
import Toast from "../components/Toast";
import { getApiErrorMessage, getMeeting, updateActionItem } from "../services/api";

const processingStatuses = new Set(["uploaded", "processing"]);

function formatDate(dateValue) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(dateValue));
}

function formatDuration(seconds) {
  const totalSeconds = Math.round(seconds);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function MeetingDetailPage() {
  const { meetingId } = useParams();
  const [meeting, setMeeting] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);
  const previousStatusRef = useRef(null);

  const shouldPoll = useMemo(() => meeting && processingStatuses.has(meeting.status), [meeting]);

  async function loadMeeting({ showLoading = false } = {}) {
    if (showLoading) {
      setIsLoading(true);
    }
    setError("");

    try {
      const meetingDetail = await getMeeting(meetingId);
      setMeeting(meetingDetail);
    } catch (loadError) {
      setError(getApiErrorMessage(loadError));
    } finally {
      setIsLoading(false);
    }
  }

  async function handleToggleActionItem(actionItem, isCompleted) {
    setMeeting((currentMeeting) => ({
      ...currentMeeting,
      action_items: currentMeeting.action_items.map((item) =>
        item.id === actionItem.id ? { ...item, is_completed: isCompleted } : item,
      ),
    }));

    try {
      const updatedItem = await updateActionItem(actionItem.id, { is_completed: isCompleted });
      setMeeting((currentMeeting) => ({
        ...currentMeeting,
        action_items: currentMeeting.action_items.map((item) => (item.id === updatedItem.id ? updatedItem : item)),
      }));
      setToast({ message: isCompleted ? "Action item marked complete." : "Action item reopened.", type: "success" });
    } catch (updateError) {
      setToast({ message: getApiErrorMessage(updateError), type: "error" });
      loadMeeting();
    }
  }

  useEffect(() => {
    loadMeeting({ showLoading: true });
  }, [meetingId]);

  useEffect(() => {
    if (!shouldPoll) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      loadMeeting();
    }, 4000);

    return () => window.clearInterval(intervalId);
  }, [shouldPoll, meetingId]);

  useEffect(() => {
    if (!toast) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timeoutId);
  }, [toast]);

  useEffect(() => {
    if (!meeting?.status) {
      return;
    }

    const previousStatus = previousStatusRef.current;
    if (processingStatuses.has(previousStatus) && meeting.status === "completed") {
      setToast({ message: "Processing finished. Summary and action items are ready.", type: "success" });
    }
    previousStatusRef.current = meeting.status;
  }, [meeting?.status]);

  return (
    <div>
      <Toast message={toast?.message} onDismiss={() => setToast(null)} type={toast?.type} />

      <Link
        className="inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-[#0071E3] transition-colors duration-150 ease-out hover:text-[#005BB5]"
        to="/"
      >
        <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
          <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Back to meetings
      </Link>

      {isLoading && <LoadingCard lines={6} title="Loading meeting" />}

      {error && (
        <section
          className="mt-6 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-5 text-[#991B1B] shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6"
          role="alert"
        >
          <h2 className="text-base font-semibold">Could not load meeting</h2>
          <p className="mt-1 text-sm leading-6">{error}</p>
          <button
            className="mt-4 rounded-md bg-[#0071E3] px-3.5 py-2 text-sm font-medium text-white transition-colors duration-150 ease-out hover:bg-[#005BB5] active:scale-[0.98]"
            onClick={() => loadMeeting({ showLoading: true })}
            type="button"
          >
            Try again
          </button>
        </section>
      )}

      {!isLoading && meeting && (
        <div className="mt-6 space-y-6">
          <section className="rounded-lg border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <h1 className="text-balance text-2xl font-semibold tracking-[-0.02em] text-[#1F2328] sm:text-3xl">
                  {meeting.title}
                </h1>
                <p className="mt-1 truncate font-mono text-xs text-[#57606A]">
                  {meeting.original_filename || meeting.audio_filename || "Audio file"}
                </p>
              </div>
              <StatusBadge status={meeting.status} />
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-[#E5E7EB] pt-4 sm:grid-cols-4">
              <div>
                <dt className="text-xs font-medium text-[#57606A]">Created</dt>
                <dd className="mt-1 font-mono text-xs tabular-nums text-[#1F2328]">{formatDate(meeting.created_at)}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#57606A]">Updated</dt>
                <dd className="mt-1 font-mono text-xs tabular-nums text-[#1F2328]">{formatDate(meeting.updated_at)}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#57606A]">Language</dt>
                <dd className="mt-1 font-mono text-xs text-[#1F2328]">{meeting.transcript?.language || "Pending"}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#57606A]">File size</dt>
                <dd className="mt-1 font-mono text-xs tabular-nums text-[#1F2328]">
                  {meeting.audio_size_bytes ? `${(meeting.audio_size_bytes / 1024 / 1024).toFixed(2)} MB` : "Unknown"}
                </dd>
              </div>
            </dl>

            {processingStatuses.has(meeting.status) && (
              <p className="mt-4 rounded-md border border-[#BFDBFE] bg-[#F0F7FF] px-3.5 py-2.5 text-sm text-[#005BB5]">
                Processing audio in the background. This page refreshes automatically.
              </p>
            )}

            {meeting.status === "failed" && (
              <p className="mt-4 rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-sm text-[#991B1B]">
                Processing failed. Check backend logs and confirm Groq, OpenRouter, and Supabase environment variables.
              </p>
            )}
          </section>

          <AudioPlayer meeting={meeting} />

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-start">
            <SummaryPanel summary={meeting.summary} />
            <ActionItemsPanel actionItems={meeting.action_items || []} onToggle={handleToggleActionItem} />
          </div>

          <section className="rounded-lg border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-lg font-semibold tracking-[-0.02em] text-[#1F2328]">Transcript</h2>
              {meeting.transcript?.duration_seconds != null && (
                <span className="font-mono text-xs tabular-nums text-[#57606A]">
                  {formatDuration(meeting.transcript.duration_seconds)} ({Math.round(meeting.transcript.duration_seconds)}s)
                </span>
              )}
            </div>

            <div className="mt-4 border-t border-[#E5E7EB] pt-4">
              {meeting.transcript?.text ? (
                <p className="max-h-[32rem] max-w-[65ch] overflow-auto whitespace-pre-wrap text-[15px] leading-7 text-[#1F2328]">
                  {meeting.transcript.text}
                </p>
              ) : (
                <p className="text-sm text-[#57606A]">Transcript will appear here after processing completes.</p>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default MeetingDetailPage;
