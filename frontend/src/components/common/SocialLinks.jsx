import { SITE } from "../../content/site";
import { useContent } from "../../hooks/common/useContent";
import { FOCUS_RING } from "../../constants/customerTheme";

// Outline brand marks (lucide has no brand icons)
const PATHS = {
  facebook: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  instagram: (
    <>
      <rect width="20" height="20" x="2" y="2" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.5 6.5h.01" />
    </>
  ),
  youtube: (
    <>
      <rect width="20" height="14" x="2" y="5" rx="4" />
      <path d="m10 9 5 3-5 3z" />
    </>
  ),
};

const SocialLinks = ({ className = "" }) => {
  const { facebookLink, instagramLink, youtubeLink } = useContent(SITE, "brand");
  const links = [
    { key: "facebook", label: "Facebook", href: facebookLink },
    { key: "instagram", label: "Instagram", href: instagramLink },
    { key: "youtube", label: "YouTube", href: youtubeLink },
  ].filter(({ href }) => /^https?:\/\//i.test(href));

  return (
  <ul className={`flex gap-3 ${className}`}>
    {links.map(({ key, label, href }) => (
      <li key={key}>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className={`grid h-11 w-11 place-items-center rounded-full border border-line text-ink-soft transition-colors hover:border-brand-200 hover:text-brand-500 ${FOCUS_RING}`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-4 w-4"
          >
            {PATHS[key]}
          </svg>
        </a>
      </li>
    ))}
  </ul>
  );
};

export default SocialLinks;
