import { FOCUS_RING, SHELL } from "../../constants/customerTheme";

// Underlined tabs from GET /filters: All + every category on sale + Combo Packs when there are any, with their counts
const CategoryTabs = ({ options, category, combo, onChange }) => {
  const categories = options?.categories || [];
  const tabs = [
    {
      key: "all",
      label: "All",
      count: categories.reduce((sum, { count }) => sum + (count || 0), 0),
      isActive: !category && !combo,
      updates: { category: "", combo: false },
    },
    ...categories.map(({ value, label, count }) => ({
      key: value,
      label,
      count,
      isActive: category === value && !combo,
      updates: { category: value, combo: false },
    })),
    ...(options?.comboCount > 0
      ? [{ key: "combo", label: "Combo Packs", count: options.comboCount, isActive: combo, updates: { category: "", combo: true } }]
      : []),
  ];

  return (
    <div className="border-b border-plum-800/7">
      <div className={SHELL}>
        <div
          role="group"
          aria-label="Product categories"
          className="-mx-5 flex gap-7 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {tabs.map(({ key, label, count, isActive, updates }) => (
            <button
              key={key}
              type="button"
              onClick={() => onChange(updates)}
              aria-pressed={isActive}
              className={`relative min-w-11 shrink-0 whitespace-nowrap py-4 text-[0.9375rem] font-medium transition-colors ${FOCUS_RING} focus-visible:ring-inset ${
                isActive ? "text-brand-500" : "text-[#514555] hover:text-ink"
              }`}
            >
              {label}
              {count > 0 && <span className={`ml-1.5 text-xs ${isActive ? "text-brand-400" : "text-ink-faint"}`}>{count}</span>}
              {isActive && <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-brand-500" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoryTabs;
