import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import Dashboard from "../components/Dashboard";
import Toast from "../components/Toast";
import UploadPanel from "../components/UploadPanel";
import { getApiErrorMessage, getMeetings } from "../services/api";

const processingStatuses = new Set(["uploaded", "processing"]);

function HomePage() {
  const navigate = useNavigate();
  const [meetings, setMeetings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  const hasActiveProcessing = useMemo(
    () => meetings.some((meeting) => processingStatuses.has(meeting.status)),
    [meetings],
  );

  const loadMeetings = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setError("");
    }
    try {
      const meetingList = await getMeetings();
      setMeetings(meetingList);
      setError("");
    } catch (loadError) {
      if (!silent) {
        setError(getApiErrorMessage(loadError));
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMeetings();
  }, [loadMeetings]);

  useEffect(() => {
    if (!hasActiveProcessing) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      loadMeetings({ silent: true });
    }, 3000);

    return () => window.clearInterval(intervalId);
  }, [hasActiveProcessing, loadMeetings]);

  useEffect(() => {
    if (!toast) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timeoutId);
  }, [toast]);

  function handleUploaded(uploadedMeeting) {
    setMeetings((currentMeetings) => [
      uploadedMeeting,
      ...currentMeetings.filter((meeting) => meeting.id !== uploadedMeeting.id),
    ]);
    if (uploadedMeeting?.id) {
      navigate(`/meetings/${uploadedMeeting.id}`);
      return;
    }
    setToast({ message: "Upload started. Processing audio in the background.", type: "success" });
  }

  return (
    <>
      <Toast message={toast?.message} onDismiss={() => setToast(null)} type={toast?.type} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:items-start">
        <UploadPanel onUploaded={handleUploaded} />
        <Dashboard
          error={error}
          isLoading={isLoading}
          isPolling={hasActiveProcessing}
          meetings={meetings}
          onRefresh={() => loadMeetings()}
        />
      </div>
    </>
  );
}

export default HomePage;
