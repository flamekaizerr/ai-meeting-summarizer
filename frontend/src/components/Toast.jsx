function Toast({ message, type = "success", onDismiss }) {
  if (!message) {
    return null;
  }

  const isError = type === "error";
  const containerStyles = isError
    ? "border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]"
    : "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]";

  return (
    <div
      aria-live="polite"
      className={`fixed right-4 top-16 z-50 flex max-w-sm items-start gap-3 rounded-lg border px-4 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${containerStyles}`}
      role="status"
    >
      {isError ? (
        <svg
          aria-hidden="true"
          className="mt-0.5 h-4 w-4 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          viewBox="0 0 24 24"
        >
          <path d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg
          aria-hidden="true"
          className="mt-0.5 h-4 w-4 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          viewBox="0 0 24 24"
        >
          <path d="m5 13 4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <p className="text-sm font-medium leading-5">{message}</p>
      <button
        aria-label="Dismiss notification"
        className="ml-auto shrink-0 rounded-md p-0.5 opacity-70 transition-colors duration-150 ease-out hover:opacity-100"
        onClick={onDismiss}
        type="button"
      >
        <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
          <path d="M6 18 18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}

export default Toast;
