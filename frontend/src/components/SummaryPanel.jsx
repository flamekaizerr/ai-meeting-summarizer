function SummaryPanel({ summary }) {
  return (
    <section className="rounded-lg border border-[#E5E5E0] bg-white p-5 sm:p-6">
      <h2 className="text-lg font-semibold tracking-[-0.02em] text-[#1C1917]">Summary</h2>

      <div className="mt-4 border-t border-[#E5E5E0] pt-4">
        {summary ? (
          <p className="max-w-[65ch] whitespace-pre-wrap text-[15px] leading-7 text-[#1C1917]">{summary}</p>
        ) : (
          <p className="text-sm text-[#78716C]">Summary will appear here after processing completes.</p>
        )}
      </div>
    </section>
  );
}

export default SummaryPanel;
