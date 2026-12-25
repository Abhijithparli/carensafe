import { m } from "framer-motion";

// One-time fade-up when scrolled into view (needs a LazyMotion ancestor)
const FadeIn = ({ className = "", delay = 0, children }) => (
  <m.div
    initial={{ opacity: 0, y: 18 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
    className={className}
  >
    {children}
  </m.div>
);

export default FadeIn;
