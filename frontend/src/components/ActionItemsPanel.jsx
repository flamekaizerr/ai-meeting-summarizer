function ActionItemsPanel({ actionItems, onToggle }) {
  const completedCount = actionItems.filter((item) => item.is_completed).length;
  const totalCount = actionItems.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <section className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="border-b border-[#E5E7EB] px-5 py-4 sm:px-6">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-lg font-semibold tracking-[-0.02em] text-[#1F2328]">Action items</h2>
          {totalCount > 0 && (
            <span className="font-mono text-xs tabular-nums text-[#57606A]">
              {completedCount}/{totalCount} completed
            </span>
          )}
        </div>

        {totalCount > 0 && (
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-sm bg-[#F4F3F1]">
            <div
              className="h-full bg-[#0071E3] transition-all duration-150 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        )}
      </div>

      {totalCount > 0 ? (
        <div className="divide-y divide-[#E5E7EB]">
          {actionItems.map((item) => (
            <label
              className="flex cursor-pointer items-start gap-3 px-5 py-3.5 transition-colors duration-150 ease-out hover:bg-[#F0F7FF]/50 sm:px-6"
              key={item.id}
            >
              <input
                checked={item.is_completed}
                className="mt-1 h-4 w-4 shrink-0 rounded border-[#D1D5DB] accent-[#0071E3]"
                onChange={(event) => onToggle(item, event.target.checked)}
                type="checkbox"
              />
              <span className="min-w-0 flex-1">
                <span
                  className={`block text-sm font-medium leading-6 ${
                    item.is_completed ? "text-[#57606A] line-through" : "text-[#1F2328]"
                  }`}
                >
                  {item.description}
                </span>
                <span className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs tabular-nums text-[#57606A]">
                  <span>Assignee: {item.assignee || "Unassigned"}</span>
                  <span>Due: {item.due_date || "None"}</span>
                </span>
              </span>
            </label>
          ))}
        </div>
      ) : (
        <p className="px-5 py-6 text-sm text-[#57606A] sm:px-6">
          Action items will appear here after processing completes.
        </p>
      )}
    </section>
  );
}

export default ActionItemsPanel;
