import { useState } from "react";

function getPendingMessage(status, hasTranscript) {
  if (status === "uploaded") {
    return "Audio is queued. Summary generation starts after transcription completes.";
  }
  if (status === "processing" && !hasTranscript) {
    return "Transcribing speech to text. Summary will be generated next.";
  }
  if (status === "processing" && hasTranscript) {
    return "Transcript is ready. Generating structured summary and action items now.";
  }
  return "Summary will appear here after processing completes.";
}

function SummaryPanel({ summary, status, hasTranscript = false, onViewTranscript, embedded = false }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!summary || !navigator.clipboard) {
      return;
    }

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const body = summary ? (
    <div className="space-y-4">
      <p className="max-w-[65ch] whitespace-pre-wrap text-[15px] leading-7 text-[#1F2328]">{summary}</p>
      {embedded && (
        <div className="flex items-center justify-end border-t border-[#E5E7EB] pt-3">
          <button
            className="rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1 text-xs font-medium text-[#1F2328] transition-colors duration-150 ease-out hover:border-[#0071E3]/40 hover:bg-[#F0F7FF] hover:text-[#0071E3] active:scale-[0.98]"
            onClick={handleCopy}
            type="button"
          >
            {copied ? "Copied" : "Copy summary"}
          </button>
        </div>
      )}
    </div>
  ) : (
    <div className="space-y-3">
      <p className="text-sm leading-6 text-[#57606A]">{getPendingMessage(status, hasTranscript)}</p>
      {(status === "uploaded" || status === "processing") && (
        <div className="space-y-2 pt-1" aria-hidden="true">
          <div className="h-3.5 w-full rounded bg-[#F4F3F1]" />
          <div className="h-3.5 w-5/6 rounded bg-[#F4F3F1]" />
          <div className="h-3.5 w-2/3 rounded bg-[#F4F3F1]" />
        </div>
      )}
      {hasTranscript && onViewTranscript && (
        <button
          className="inline-flex items-center rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#0071E3] transition-colors duration-150 ease-out hover:border-[#0071E3]/40 hover:bg-[#F0F7FF] hover:text-[#005BB5] active:scale-[0.98]"
          onClick={onViewTranscript}
          type="button"
        >
          Read transcript while summary finishes
        </button>
      )}
    </div>
  );

  if (embedded) {
    return body;
  }

  return (
    <section className="rounded-lg border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-[-0.02em] text-[#1F2328]">Summary</h2>
        {summary && (
          <button
            className="rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1 text-xs font-medium text-[#1F2328] transition-colors duration-150 ease-out hover:border-[#0071E3]/40 hover:bg-[#F0F7FF] hover:text-[#0071E3] active:scale-[0.98]"
            onClick={handleCopy}
            type="button"
          >
            {copied ? "Copied" : "Copy"}
          </button>
        )}
      </div>

      <div className="mt-4 border-t border-[#E5E7EB] pt-4">{body}</div>
    </section>
  );
}

export default SummaryPanel;
