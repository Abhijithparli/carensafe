import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { m } from "framer-motion";
import { Search } from "lucide-react";
import { BRAND_GRADIENT, FOCUS_RING, buildShopSearch } from "./navConfig";

// Dropdown search under the header
const SearchPanel = ({ id, onClose }) => {
  const [query, setQuery] = useState("");
  const panelRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    const handlePointer = (e) => {
      // The header toggle button handles its own clicks
      if (e.target.closest?.("[data-search-toggle]")) return;
      if (!panelRef.current?.contains(e.target)) onClose();
    };
    document.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handlePointer);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handlePointer);
    };
  }, [onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const term = query.trim();
    if (!term) return;
    onClose();
    navigate(buildShopSearch(term));
  };

  return (
    <m.div
      id={id}
      ref={panelRef}
      initial={{ opacity: 0, y: -14, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.98 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="absolute right-5 origin-top-right top-full mt-2 w-[min(calc(100vw-2.5rem),560px)] rounded-card glass-solid sm:right-8 lg:right-12"
    >
      <form role="search" onSubmit={handleSubmit} className="flex items-center gap-2 p-2.5 sm:gap-3 sm:p-3">
        <label htmlFor={`${id}-input`} className="sr-only">
          Search products
        </label>
        <div className="flex-1 min-w-0 flex items-center gap-3 h-12 px-4 rounded-full border border-line bg-cream/80 focus-within:bg-white focus-within:border-brand-500 focus-within:shadow-[0_0_0_3px_rgba(233,79,155,0.12)] transition-all">
          <Search size={18} aria-hidden="true" className="text-ink-faint flex-shrink-0" />
          <input
            id={`${id}-input`}
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pads, liners, night care…"
            className="flex-1 min-w-0 bg-transparent outline-none text-[14.5px] text-ink placeholder:text-ink-faint"
          />
        </div>
        <button
          type="submit"
          className={`h-12 px-5 sm:px-6 rounded-btn text-[14px] font-semibold text-white ${BRAND_GRADIENT} hover:opacity-90 transition-opacity ${FOCUS_RING}`}
        >
          Search
        </button>
      </form>
    </m.div>
  );
};

export default SearchPanel;
