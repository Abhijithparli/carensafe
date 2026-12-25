import { m } from "framer-motion";

// One-time fade-in for page sections (needs a LazyMotion ancestor)
const Reveal = ({ className = "", children, ...props }) => (
  <m.section
    initial={{ opacity: 0, y: 28 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.1 }}
    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    className={className}
    {...props}
  >
    {children}
  </m.section>
);

export default Reveal;
