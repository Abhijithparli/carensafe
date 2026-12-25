import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { CONTAINER, FOCUS_RING } from "../../constants/customerTheme";

const ROUND_BUTTON = `grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/15 text-cream transition-colors hover:bg-white/30 ${FOCUS_RING}`;

// Full-screen viewer: native <dialog> (focus stays inside, Escape closes), arrow keys move between images
const Viewer = ({ image, onMove, onClose }) => {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      dialog.close();
    };
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === "ArrowRight") onMove(1);
    if (e.key === "ArrowLeft") onMove(-1);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label={image.title}
      onKeyDown={handleKeyDown}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-plum-900/95 p-4 text-cream backdrop:bg-plum-900/60 sm:p-8"
    >
      <div className="flex h-full flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <p className="font-display text-xl">{image.title}</p>
          <button type="button" onClick={onClose} aria-label="Close" className={ROUND_BUTTON}>
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
        <img src={image.image} alt={image.description} className="min-h-0 w-full flex-1 object-contain" />
        <div className="flex justify-center gap-3">
          <button type="button" onClick={() => onMove(-1)} aria-label="Previous image" className={ROUND_BUTTON}>
            <ChevronLeft aria-hidden="true" className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => onMove(1)} aria-label="Next image" className={ROUND_BUTTON}>
            <ChevronRight aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
      </div>
    </dialog>
  );
};

const ALL = "all";

// Pictures with a filter made from their groups
const Gallery = ({ eyebrow, title, items }) => {
  const [kind, setKind] = useState(ALL);
  const [openIndex, setOpenIndex] = useState(null);
  const groups = [...new Set(items.map(({ group }) => group).filter(Boolean))];
  const images = kind === ALL ? items : items.filter(({ group }) => group === kind);
  const tabs = [{ key: ALL, label: "All" }, ...groups.map((group) => ({ key: group, label: group }))];

  return (
    <section id="gallery" aria-labelledby="gallery-title" className="scroll-mt-16 bg-white pb-18 sm:pb-24 lg:pb-28">
      <div className={CONTAINER}>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <div>
            <p className="eyebrow text-ink-soft">{eyebrow}</p>
            <h2 id="gallery-title" className="display-lg mt-5 max-w-[16ch] text-ink">
              {title}
            </h2>
          </div>
          {groups.length > 1 && (
            <div role="group" aria-label="Filter pictures" className="flex flex-wrap items-center gap-x-7 lg:justify-end">
              {tabs.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setKind(key)}
                  aria-pressed={kind === key}
                  className={`flex min-h-11 items-center text-[0.6875rem] font-bold uppercase tracking-[0.16em] transition-colors ${FOCUS_RING} ${
                    kind === key ? "text-ink" : "text-ink-soft hover:text-ink"
                  }`}
                >
                  <span className={`border-b pb-1.5 ${kind === key ? "border-brand-500" : "border-transparent"}`}>{label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <p className="sr-only" aria-live="polite">
          {images.length} images
        </p>
        <ul className="mt-12 columns-2 gap-5 lg:mt-14 lg:columns-3 lg:gap-6">
          {images.map((image, index) => (
            <li key={`${image.image}-${index}`} className="mb-5 break-inside-avoid lg:mb-6">
              <button
                type="button"
                onClick={() => setOpenIndex(index)}
                aria-label={`Open: ${image.title}`}
                className={`group relative block w-full overflow-hidden rounded-[16px] bg-iris-100 text-left ${FOCUS_RING}`}
              >
                <img
                  src={image.image}
                  alt={image.description}
                  loading="lazy"
                  className="h-auto w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <span className="absolute inset-0 flex items-end justify-between gap-4 bg-gradient-to-t from-plum-900/80 via-plum-900/15 to-transparent p-4 text-cream opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 sm:p-5">
                  <span className="font-display text-[1.0625rem] leading-snug sm:text-[1.2rem]">{image.title}</span>
                  <ArrowUpRight aria-hidden="true" className="h-5 w-5 shrink-0" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {openIndex !== null && (
        <Viewer
          image={images[openIndex]}
          onMove={(step) => setOpenIndex((index) => (index + step + images.length) % images.length)}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </section>
  );
};

export default Gallery;
