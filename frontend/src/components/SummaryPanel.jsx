function SummaryPanel({ summary }) {
  return (
    <section className="rounded-lg border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6">
      <h2 className="text-lg font-semibold tracking-[-0.02em] text-[#1F2328]">Summary</h2>

      <div className="mt-4 border-t border-[#E5E7EB] pt-4">
        {summary ? (
          <p className="max-w-[65ch] whitespace-pre-wrap text-[15px] leading-7 text-[#1F2328]">{summary}</p>
        ) : (
          <p className="text-sm text-[#57606A]">Summary will appear here after processing completes.</p>
        )}
      </div>
    </section>
  );
}

export default SummaryPanel;
