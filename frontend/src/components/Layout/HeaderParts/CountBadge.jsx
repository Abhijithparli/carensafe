import { useState } from "react";

// Number on the cart / wishlist icon. Pops when the count changes (not when a page opens with it)
const CountBadge = ({ count, className = "right-0.5 top-0.5" }) => {
  const [initialCount] = useState(count);
  if (!(count > 0)) return null;
  return (
    <span
      key={count}
      className={`${count === initialCount ? "" : "animate-badge-pop"} absolute ${className} min-w-[18px] h-[18px] px-1 rounded-full bg-brand-500 text-white text-[10px] font-bold leading-[18px] text-center ring-2 ring-white`}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
};

export default CountBadge;
