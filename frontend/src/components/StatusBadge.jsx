const statusConfig = {
  uploaded: {
    label: "Uploaded",
    className: "border-[#E5E7EB] bg-[#F4F3F1] text-[#57606A]",
  },
  processing: {
    label: "Processing",
    className: "border-[#BFDBFE] bg-[#F0F7FF] text-[#005BB5]",
  },
  completed: {
    label: "Completed",
    className: "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]",
  },
  failed: {
    label: "Failed",
    className: "border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]",
  },
};

function StatusBadge({ status }) {
  const config = statusConfig[status] || {
    label: status ? status.charAt(0).toUpperCase() + status.slice(1) : "Unknown",
    className: "border-[#E5E7EB] bg-[#F4F3F1] text-[#57606A]",
  };

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 text-xs font-medium ${config.className}`}
    >
      {config.label}
    </span>
  );
}

export default StatusBadge;
