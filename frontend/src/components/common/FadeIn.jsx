import { m } from "framer-motion";

// One-time glide-in when scrolled into view (needs a LazyMotion ancestor). Pass a growing `delay` to stagger a list.
const FadeIn = ({ className = "", delay = 0, children }) => (
  <m.div
    initial={{ opacity: 0, y: 32, scale: 0.98 }}
    whileInView={{ opacity: 1, y: 0, scale: 1 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    className={className}
  >
    {children}
  </m.div>
);

export default FadeIn;
