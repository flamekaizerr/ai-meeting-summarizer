import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";

import ActionItemsPanel from "../components/ActionItemsPanel";
import AudioPlayer from "../components/AudioPlayer";
import LoadingCard from "../components/LoadingCard";
import StatusBadge from "../components/StatusBadge";
import SummaryPanel from "../components/SummaryPanel";
import Toast from "../components/Toast";
import { getApiErrorMessage, getMeeting, updateActionItem } from "../services/api";

const processingStatuses = new Set(["uploaded", "processing"]);

const PROCESSING_STAGES = [
  { id: 1, label: "Audio uploaded" },
  { id: 2, label: "Transcribing speech" },
  { id: 3, label: "Generating summary & action items" },
];

function getProcessingProgress(meeting) {
  if (!meeting) {
    return null;
  }

  if (meeting.status === "completed") {
    return {
      percent: 100,
      activeStage: 4,
      headline: "Processing complete",
      detail: "Summary, action items, and transcript are ready.",
    };
  }

  if (meeting.status === "uploaded") {
    return {
      percent: 35,
      activeStage: 1,
      headline: "Audio uploaded",
      detail: "Recording received and queued for speech transcription.",
    };
  }

  if (meeting.status === "processing") {
    if (meeting.transcript?.text) {
      return {
        percent: 85,
        activeStage: 3,
        headline: "Generating summary & action items",
        detail: "Transcript ready. Extracting summary and action items.",
      };
    }

    return {
      percent: 70,
      activeStage: 2,
      headline: "Transcribing speech",
      detail: "Converting spoken audio into a full transcript.",
    };
  }

  return null;
}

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
  const [activeTab, setActiveTab] = useState("summary");
  const [justCompleted, setJustCompleted] = useState(false);
  const [copiedTranscript, setCopiedTranscript] = useState(false);
  const previousStatusRef = useRef(null);

  const shouldPoll = useMemo(() => meeting && processingStatuses.has(meeting.status), [meeting]);
  const progress = useMemo(() => getProcessingProgress(meeting), [meeting]);
  const showProgressPanel = Boolean(meeting && progress && (processingStatuses.has(meeting.status) || justCompleted));

  const loadMeeting = useCallback(
    async ({ showLoading = false, silent = false } = {}) => {
      if (showLoading) {
        setIsLoading(true);
      }
      if (!silent) {
        setError("");
      }

      try {
        const meetingDetail = await getMeeting(meetingId);
        setMeeting(meetingDetail);
        setError("");
      } catch (loadError) {
        if (!silent) {
          setError(getApiErrorMessage(loadError));
        }
      } finally {
        setIsLoading(false);
      }
    },
    [meetingId],
  );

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
      loadMeeting({ silent: true });
    }
  }

  async function handleCopyTranscript() {
    const transcriptText = meeting?.transcript?.text;
    if (!transcriptText || !navigator.clipboard) {
      return;
    }

    try {
      await navigator.clipboard.writeText(transcriptText);
      setCopiedTranscript(true);
      window.setTimeout(() => setCopiedTranscript(false), 2000);
    } catch {
      setCopiedTranscript(false);
    }
  }

  useEffect(() => {
    setActiveTab("summary");
    setJustCompleted(false);
    previousStatusRef.current = null;
    loadMeeting({ showLoading: true });
  }, [meetingId, loadMeeting]);

  useEffect(() => {
    if (!shouldPoll) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      loadMeeting({ silent: true });
    }, 2000);

    return () => window.clearInterval(intervalId);
  }, [shouldPoll, loadMeeting]);

  useEffect(() => {
    if (!toast) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timeoutId);
  }, [toast]);

  useEffect(() => {
    if (!meeting?.status) {
      return undefined;
    }

    const previousStatus = previousStatusRef.current;
    previousStatusRef.current = meeting.status;

    if (processingStatuses.has(previousStatus) && meeting.status === "completed") {
      setJustCompleted(true);
      setToast({ message: "Processing finished. Summary and action items are ready.", type: "success" });
      const timeoutId = window.setTimeout(() => setJustCompleted(false), 4500);
      return () => window.clearTimeout(timeoutId);
    }

    return undefined;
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
        <div className="mt-4 space-y-5">
          <section className="rounded-lg border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-balance text-xl font-semibold tracking-[-0.02em] text-[#1F2328] sm:text-2xl">
                    {meeting.title}
                  </h1>
                  <StatusBadge status={meeting.status} />
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs tabular-nums text-[#57606A]">
                  <span className="truncate">{meeting.original_filename || meeting.audio_filename || "Audio file"}</span>
                  <span>Created {formatDate(meeting.created_at)}</span>
                  <span>
                    Duration{" "}
                    {meeting.transcript?.duration_seconds != null
                      ? formatDuration(meeting.transcript.duration_seconds)
                      : "Pending"}
                  </span>
                  <span>Language {meeting.transcript?.language || "Pending"}</span>
                  {meeting.audio_size_bytes ? (
                    <span>{(meeting.audio_size_bytes / 1024 / 1024).toFixed(2)} MB</span>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="mt-4 border-t border-[#E5E7EB] pt-3.5">
              <AudioPlayer compact meeting={meeting} />
            </div>

            {meeting.status === "failed" && (
              <p className="mt-4 rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-sm text-[#991B1B]">
                Processing failed. Check backend logs and confirm Groq, OpenRouter, and Supabase environment variables.
              </p>
            )}
          </section>

          {showProgressPanel && (
            <section
              aria-live="polite"
              className="rounded-lg border border-[#BFDBFE] bg-[#F0F7FF] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
            >
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <h2 className="text-sm font-semibold tracking-[-0.01em] text-[#1F2328]">{progress.headline}</h2>
                  <p className="mt-0.5 text-xs text-[#57606A]">{progress.detail}</p>
                </div>
                <span className="shrink-0 font-mono text-sm font-semibold tabular-nums text-[#0071E3]">
                  {progress.percent}%
                </span>
              </div>

              <div
                aria-label="Meeting processing progress"
                aria-valuemax={100}
                aria-valuemin={0}
                aria-valuenow={progress.percent}
                className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white"
                role="progressbar"
              >
                <div
                  className="h-full rounded-full bg-[#0071E3] transition-all duration-300 ease-out"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>

              <ol className="mt-3.5 grid gap-2 sm:grid-cols-3">
                {PROCESSING_STAGES.map((stage) => {
                  const isDone = progress.activeStage > stage.id;
                  const isCurrent = progress.activeStage === stage.id;

                  return (
                    <li
                      className={`flex items-center gap-2.5 rounded-md border px-3 py-2 text-xs font-medium transition-colors duration-150 ease-out ${
                        isCurrent
                          ? "border-[#0071E3]/40 bg-white text-[#1F2328]"
                          : isDone
                            ? "border-[#BFDBFE] bg-white/70 text-[#005BB5]"
                            : "border-[#E5E7EB] bg-white/40 text-[#57606A]"
                      }`}
                      key={stage.id}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold tabular-nums ${
                          isDone || isCurrent
                            ? "bg-[#0071E3] text-white"
                            : "border border-[#D1D5DB] bg-white text-[#57606A]"
                        }`}
                      >
                        {isDone ? (
                          <svg aria-hidden="true" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                            <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        ) : (
                          stage.id
                        )}
                      </span>
                      <span className="truncate">{stage.label}</span>
                    </li>
                  );
                })}
              </ol>
            </section>
          )}

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-start">
            <section className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] bg-[#F4F3F1] px-5 pt-2.5 sm:px-6">
                <div aria-label="Meeting results" className="flex items-center gap-5" role="tablist">
                  <button
                    aria-controls="panel-summary"
                    aria-selected={activeTab === "summary"}
                    className={`-mb-px border-b-2 pb-2.5 pt-1 text-sm font-semibold tracking-[-0.01em] transition-colors duration-150 ease-out ${
                      activeTab === "summary"
                        ? "border-[#0071E3] text-[#0071E3]"
                        : "border-transparent text-[#57606A] hover:text-[#1F2328]"
                    }`}
                    id="tab-summary"
                    onClick={() => setActiveTab("summary")}
                    role="tab"
                    type="button"
                  >
                    Summary
                  </button>

                  <button
                    aria-controls="panel-transcript"
                    aria-selected={activeTab === "transcript"}
                    className={`-mb-px inline-flex items-center gap-2 border-b-2 pb-2.5 pt-1 text-sm font-semibold tracking-[-0.01em] transition-colors duration-150 ease-out ${
                      activeTab === "transcript"
                        ? "border-[#0071E3] text-[#0071E3]"
                        : "border-transparent text-[#57606A] hover:text-[#1F2328]"
                    }`}
                    id="tab-transcript"
                    onClick={() => setActiveTab("transcript")}
                    role="tab"
                    type="button"
                  >
                    <span>Transcript</span>
                    {meeting.transcript?.text && (
                      <span className="rounded bg-[#F0F7FF] px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[#005BB5]">
                        {meeting.transcript?.duration_seconds != null
                          ? formatDuration(meeting.transcript.duration_seconds)
                          : "Ready"}
                      </span>
                    )}
                  </button>
                </div>

                {activeTab === "transcript" && meeting.transcript?.text && (
                  <button
                    className="mb-2 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1 text-xs font-medium text-[#1F2328] transition-colors duration-150 ease-out hover:border-[#0071E3]/40 hover:bg-[#F0F7FF] hover:text-[#0071E3] active:scale-[0.98]"
                    onClick={handleCopyTranscript}
                    type="button"
                  >
                    {copiedTranscript ? "Copied" : "Copy transcript"}
                  </button>
                )}
              </div>

              <div
                aria-labelledby={activeTab === "summary" ? "tab-summary" : "tab-transcript"}
                className="p-5 sm:p-6"
                id={activeTab === "summary" ? "panel-summary" : "panel-transcript"}
                role="tabpanel"
              >
                {activeTab === "summary" ? (
                  <SummaryPanel
                    embedded
                    hasTranscript={Boolean(meeting.transcript?.text)}
                    onViewTranscript={() => setActiveTab("transcript")}
                    status={meeting.status}
                    summary={meeting.summary}
                  />
                ) : meeting.transcript?.text ? (
                  <div>
                    <p className="max-h-[32rem] max-w-[65ch] overflow-auto whitespace-pre-wrap text-[15px] leading-7 text-[#1F2328]">
                      {meeting.transcript.text}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm leading-6 text-[#57606A]">
                      {processingStatuses.has(meeting.status)
                        ? "Transcribing speech to text. The full transcript will appear here automatically."
                        : "Transcript will appear here after processing completes."}
                    </p>
                    {processingStatuses.has(meeting.status) && (
                      <div className="space-y-2 pt-1" aria-hidden="true">
                        <div className="h-3.5 w-full rounded bg-[#F4F3F1]" />
                        <div className="h-3.5 w-11/12 rounded bg-[#F4F3F1]" />
                        <div className="h-3.5 w-3/4 rounded bg-[#F4F3F1]" />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>

            <ActionItemsPanel actionItems={meeting.action_items || []} onToggle={handleToggleActionItem} />
          </div>
        </div>
      )}
    </div>
  );
}

export default MeetingDetailPage;
