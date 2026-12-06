import { getMeetingAudioUrl } from "../services/api";

function formatDuration(seconds) {
  if (!seconds && seconds !== 0) {
    return null;
  }

  const totalSeconds = Math.round(seconds);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function AudioPlayer({ meeting }) {
  const durationLabel = formatDuration(meeting.transcript?.duration_seconds);

  return (
    <section className="rounded-lg border border-[#E5E5E0] bg-white p-5">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h2 className="text-sm font-semibold text-[#1C1917]">Original audio</h2>
        <div className="flex items-center gap-3 font-mono text-xs tabular-nums text-[#78716C]">
          <span className="truncate">{meeting.original_filename || meeting.audio_filename || "Meeting audio"}</span>
          {durationLabel && <span>{durationLabel}</span>}
        </div>
      </div>

      <audio className="mt-3 w-full" controls preload="metadata" src={getMeetingAudioUrl(meeting.id)}>
        Your browser does not support audio playback.
      </audio>
    </section>
  );
}

export default AudioPlayer;
