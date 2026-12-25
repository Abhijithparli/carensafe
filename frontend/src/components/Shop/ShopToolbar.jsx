import { useEffect, useId, useState } from "react";
import { ChevronDown, Loader2, Search, SlidersHorizontal, X } from "lucide-react";
import { SHOP_SORT_OPTIONS } from "../../constants/shopOptions";
import { FOCUS_RING } from "../../constants/customerTheme";

const SEARCH_DEBOUNCE_MS = 400;

const CONTROL =
  "h-11 rounded-full border border-plum-800/10 bg-transparent text-[0.8125rem] font-medium text-ink-soft transition-colors hover:border-brand-200 hover:text-ink sm:h-9";

/**
 * Result count, search (debounced 400ms, clear button), Filter button (opens the drawer) and sort menu.
 * `onSearch` must be stable (useCallback): it runs from a debounce effect.
 */
const ShopToolbar = ({ search, onSearch, sort, onSortChange, resultText, isUpdating, activeFilterCount, onOpenFilters }) => {
  const searchId = useId();
  const sortId = useId();
  const [input, setInput] = useState(search);
  const [lastSearch, setLastSearch] = useState(search);

  // Search changed outside the box (back button, header search, Clear all) → mirror it
  if (search !== lastSearch) {
    setLastSearch(search);
    if (input.trim() !== search) setInput(search);
  }

  useEffect(() => {
    const term = input.trim();
    if (term === search) return undefined;
    const timer = setTimeout(() => onSearch(term), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [input, search, onSearch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() !== search) onSearch(input.trim());
  };

  const clearSearch = () => {
    setInput("");
    if (search) onSearch("");
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <p aria-live="polite" className="flex items-center gap-2 text-[0.8125rem] font-medium text-ink-soft">
        {resultText}
        {isUpdating && <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin text-brand-500" />}
      </p>

      <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:w-auto">
        <form role="search" onSubmit={handleSubmit} className="relative w-full sm:w-60">
          <label htmlFor={searchId} className="sr-only">
            Search products
          </label>
          <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" />
          <input
            id={searchId}
            type="search"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Search products"
            maxLength={100}
            autoComplete="off"
            className={`${CONTROL} w-full pl-9 pr-10 placeholder:text-ink-faint focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 [&::-webkit-search-cancel-button]:hidden`}
          />
          {input && (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className={`absolute right-0.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-ink-faint transition-colors hover:text-brand-600 ${FOCUS_RING}`}
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          )}
        </form>

        <button
          type="button"
          onClick={onOpenFilters}
          aria-haspopup="dialog"
          className={`${CONTROL} flex items-center gap-2 px-3.5 ${FOCUS_RING}`}
        >
          <SlidersHorizontal aria-hidden="true" className="h-3.5 w-3.5" />
          Filter
          {activeFilterCount > 0 && (
            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand-500 px-1.5 text-[11px] font-bold text-white">
              {activeFilterCount}
              <span className="sr-only"> active</span>
            </span>
          )}
        </button>

        <div className="relative min-w-0">
          <label htmlFor={sortId} className="sr-only">
            Sort by
          </label>
          <select
            id={sortId}
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            className={`${CONTROL} max-w-full cursor-pointer appearance-none py-0 pl-3.5 pr-8 ${FOCUS_RING}`}
          >
            {SHOP_SORT_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                Sort by: {label}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" />
        </div>
      </div>
    </div>
  );
};

export default ShopToolbar;
