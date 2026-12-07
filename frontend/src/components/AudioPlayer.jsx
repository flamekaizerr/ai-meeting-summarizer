import { useEffect, useRef, useState } from "react";

import { getMeetingAudioUrl } from "../services/api";

function formatDuration(seconds) {
  if (!seconds && seconds !== 0) {
    return null;
  }

  const totalSeconds = Math.max(0, Math.round(seconds));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function AudioPlayer({ meeting, compact = false }) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(meeting.transcript?.duration_seconds || 0);
  const [hasError, setHasError] = useState(false);

  const audioUrl = getMeetingAudioUrl(meeting.id);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(meeting.transcript?.duration_seconds || 0);
    setHasError(false);
  }, [meeting.id, meeting.transcript?.duration_seconds]);

  const effectiveDuration = duration || meeting.transcript?.duration_seconds || 0;
  const progressPercent = effectiveDuration > 0 ? Math.min(100, (currentTime / effectiveDuration) * 100) : 0;
  const durationLabel = formatDuration(effectiveDuration);
  const currentTimeLabel = formatDuration(currentTime) || "0:00";

  async function handleTogglePlay() {
    const audioElement = audioRef.current;
    if (!audioElement || hasError) {
      return;
    }

    if (audioElement.paused) {
      try {
        await audioElement.play();
      } catch {
        setHasError(true);
      }
    } else {
      audioElement.pause();
    }
  }

  function handleSeek(event) {
    const nextTime = Number(event.target.value);
    setCurrentTime(nextTime);
    if (audioRef.current) {
      audioRef.current.currentTime = nextTime;
    }
  }

  const audioElement = (
    <audio
      onDurationChange={(event) => {
        if (Number.isFinite(event.currentTarget.duration) && event.currentTarget.duration > 0) {
          setDuration(event.currentTarget.duration);
        }
      }}
      onEnded={() => {
        setIsPlaying(false);
        setCurrentTime(0);
      }}
      onError={() => {
        setIsPlaying(false);
        setHasError(true);
      }}
      onLoadedMetadata={(event) => {
        setHasError(false);
        if (Number.isFinite(event.currentTarget.duration) && event.currentTarget.duration > 0) {
          setDuration(event.currentTarget.duration);
        }
      }}
      onPause={() => setIsPlaying(false)}
      onPlay={() => {
        setHasError(false);
        setIsPlaying(true);
      }}
      onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
      preload="metadata"
      ref={audioRef}
      src={audioUrl}
    />
  );

  const controls = (
    <div
      className={`flex items-center gap-3 rounded-md border border-[#E5E7EB] bg-[#F4F3F1] px-3 ${
        compact ? "py-2" : "mt-3 py-2.5"
      }`}
    >
      <button
        aria-label={isPlaying ? "Pause audio" : "Play audio"}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#0071E3] text-white transition-colors duration-150 ease-out hover:bg-[#005BB5] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        disabled={hasError}
        onClick={handleTogglePlay}
        type="button"
      >
        {isPlaying ? (
          <svg aria-hidden="true" className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 5h4v14H6V5Zm8 0h4v14h-4V5Z" />
          </svg>
        ) : (
          <svg aria-hidden="true" className="h-3.5 w-3.5 translate-x-px" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.6-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
          </svg>
        )}
      </button>

      {compact && (
        <span className="hidden text-xs font-medium text-[#57606A] sm:inline">Audio</span>
      )}

      <span className="w-10 shrink-0 font-mono text-xs tabular-nums text-[#57606A]">{currentTimeLabel}</span>

      <div className="relative flex h-5 flex-1 items-center rounded-md focus-within:ring-2 focus-within:ring-[#0071E3] focus-within:ring-offset-2">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white">
          <div
            className="h-full bg-[#0071E3] transition-[width] duration-75 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div
          className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-white bg-[#0071E3] shadow-sm"
          style={{ left: `${progressPercent}%` }}
        />
        <input
          aria-label="Seek audio"
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
          disabled={hasError || effectiveDuration <= 0}
          max={effectiveDuration || 0}
          min={0}
          onChange={handleSeek}
          step="0.1"
          type="range"
          value={Math.min(currentTime, effectiveDuration || 0)}
        />
      </div>

      <span className="w-10 shrink-0 text-right font-mono text-xs tabular-nums text-[#57606A]">
        {durationLabel || "--:--"}
      </span>
    </div>
  );

  if (compact) {
    return (
      <div>
        {audioElement}
        {controls}
        {hasError && (
          <p className="mt-1.5 text-xs text-[#57606A]">Audio preview is unavailable for this recording.</p>
        )}
      </div>
    );
  }

  return (
    <section className="rounded-lg border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h2 className="text-sm font-semibold text-[#1F2328]">Original audio</h2>
        <div className="flex items-center gap-3 font-mono text-xs tabular-nums text-[#57606A]">
          <span className="truncate">{meeting.original_filename || meeting.audio_filename || "Meeting audio"}</span>
          {durationLabel && <span>{durationLabel}</span>}
        </div>
      </div>

      {audioElement}
      {controls}

      {hasError && (
        <p className="mt-2 text-xs text-[#57606A]">Audio preview is unavailable for this recording.</p>
      )}
    </section>
  );
}

export default AudioPlayer;
