function ActionItemsPanel({ actionItems, onToggle }) {
  const completedCount = actionItems.filter((item) => item.is_completed).length;
  const totalCount = actionItems.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <section className="overflow-hidden rounded-lg border border-[#E5E5E0] bg-white">
      <div className="border-b border-[#E5E5E0] px-5 py-4 sm:px-6">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-lg font-semibold tracking-[-0.02em] text-[#1C1917]">Action items</h2>
          {totalCount > 0 && (
            <span className="font-mono text-xs tabular-nums text-[#57534E]">
              {completedCount}/{totalCount} completed
            </span>
          )}
        </div>

        {totalCount > 0 && (
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-sm bg-[#F2F1EC]">
            <div
              className="h-full bg-[#1C1917] transition-all duration-150 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        )}
      </div>

      {totalCount > 0 ? (
        <div className="divide-y divide-[#E5E5E0]">
          {actionItems.map((item) => (
            <label
              className="flex cursor-pointer items-start gap-3 px-5 py-3.5 transition-colors duration-150 ease-out hover:bg-[#FAF9F6] sm:px-6"
              key={item.id}
            >
              <input
                checked={item.is_completed}
                className="mt-1 h-4 w-4 shrink-0 rounded border-[#D6D3CD] accent-[#1C1917]"
                onChange={(event) => onToggle(item, event.target.checked)}
                type="checkbox"
              />
              <span className="min-w-0 flex-1">
                <span
                  className={`block text-sm font-medium leading-6 ${
                    item.is_completed ? "text-[#78716C] line-through" : "text-[#1C1917]"
                  }`}
                >
                  {item.description}
                </span>
                <span className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs tabular-nums text-[#57534E]">
                  <span>Assignee: {item.assignee || "Unassigned"}</span>
                  <span>Due: {item.due_date || "None"}</span>
                </span>
              </span>
            </label>
          ))}
        </div>
      ) : (
        <p className="px-5 py-6 text-sm text-[#78716C] sm:px-6">
          Action items will appear here after processing completes.
        </p>
      )}
    </section>
  );
}

export default ActionItemsPanel;
