function LoadingCard({ title = "Loading", lines = 4 }) {
  return (
    <section
      aria-busy="true"
      className="mt-6 rounded-lg border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6"
    >
      <p className="sr-only">{title}</p>
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2.5">
          <div className="h-6 w-56 rounded-md bg-[#F4F3F1]" />
          <div className="h-4 w-40 rounded-md bg-[#F4F3F1]" />
        </div>
        <div className="h-6 w-20 rounded-md bg-[#F4F3F1]" />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[#E5E7EB] pt-4 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div className="space-y-1.5" key={index}>
            <div className="h-3 w-14 rounded bg-[#F4F3F1]" />
            <div className="h-4 w-24 rounded bg-[#F4F3F1]" />
          </div>
        ))}
      </div>

      <div className="mt-6 space-y-2.5 border-t border-[#E5E7EB] pt-5">
        {Array.from({ length: lines }).map((_, index) => (
          <div
            className="h-4 rounded bg-[#F4F3F1]"
            key={index}
            style={{ width: `${Math.max(45, 96 - index * 10)}%` }}
          />
        ))}
      </div>
    </section>
  );
}

export default LoadingCard;
