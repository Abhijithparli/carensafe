// A small Santa hat that sits on the corner of the logo (decorative)
const SantaHat = ({ className = "" }) => (
  <svg aria-hidden="true" viewBox="0 0 40 34" className={`pointer-events-none ${className}`}>
    <path d="M6 24 C9 12 17 3 29 4 C33 4 36 8 35 13 C31 9 26 10 24 16 L22 24 Z" fill="#d61f3a" />
    <path d="M24 16 C26 10 31 9 35 13" fill="none" stroke="#a3132b" strokeWidth="1.2" />
    <rect x="3" y="22" width="23" height="7" rx="3.5" fill="#ffffff" stroke="#f1e8ee" />
    <circle cx="35" cy="15" r="4" fill="#ffffff" stroke="#f1e8ee" />
  </svg>
);

export default SantaHat;
