import { ArrowLeft, ChevronRight, Eye, EyeOff, RotateCcw } from "lucide-react";
import { SHARED_SECTIONS, sectionByKey } from "../../../content/editorPages";
import { entryPath, getAt, originalAt, setAt } from "../../../utils/contentEdit";
import { PAGE_LINKS, fieldLabel } from "../../../utils/contentForm";
import ContentFields from "./ContentFields";

const ICON_BUTTON =
  "grid h-10 w-10 flex-shrink-0 place-items-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500";

const SectionRow = ({ sectionKey, value, isChanged, onOpen, onEdit }) => {
  const { label } = sectionByKey(sectionKey);
  const canHide = typeof value.visible === "boolean";
  const isHidden = value.visible === false;
  return (
    <li className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => onOpen(sectionKey, [])}
        className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-xl px-3 text-left text-[14px] font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        <span className={`min-w-0 flex-1 truncate ${isHidden ? "text-slate-400" : ""}`}>{label}</span>
        {isChanged && (
          <span className="h-2 w-2 flex-shrink-0 rounded-full bg-amber-500">
            <span className="sr-only">Not published yet</span>
          </span>
        )}
        <ChevronRight size={16} aria-hidden="true" className="flex-shrink-0 text-slate-300" />
      </button>
      {canHide && (
        <button
          type="button"
          aria-label={`${isHidden ? "Show" : "Hide"} “${label}”`}
          title={isHidden ? "Show on the page" : "Hide from the page"}
          onClick={() => onEdit(sectionKey, (old) => ({ ...old, visible: isHidden }))}
          className={ICON_BUTTON}
        >
          {isHidden ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
        </button>
      )}
    </li>
  );
};

const SectionList = ({ title, keys, valueOf, drafts, ...actions }) => (
  <section>
    <h2 className="px-3 pb-1.5 text-[13px] font-bold text-slate-900">{title}</h2>
    <ul>
      {keys.map((key) => (
        <SectionRow key={key} sectionKey={key} value={valueOf(key)} isChanged={key in drafts} {...actions} />
      ))}
    </ul>
  </section>
);

// Fields of a section, or of the one entry / button that was clicked
const PartForm = ({ part, value, onOpen, onClose, onEdit }) => {
  const { key, path } = part;
  const section = sectionByKey(key);
  const inner = getAt(value, path);
  const isPart = path.length > 0 && inner && typeof inner === "object" && !Array.isArray(inner);
  const shownPath = isPart ? path : [];
  const entry = entryPath(shownPath);
  const name = shownPath.at(-1);
  const isEntry = typeof name === "number";
  const listName = isEntry ? shownPath.at(-2) : name;
  const title = isEntry ? `${fieldLabel(listName)}: ${name + 1} of ${getAt(value, shownPath.slice(0, -1)).length}` : fieldLabel(String(name));

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-1 border-b border-slate-100 p-3">
        <button type="button" onClick={() => (isPart ? onOpen(key, []) : onClose())} aria-label={isPart ? "Back to the whole section" : "Back to all sections"} className={ICON_BUTTON}>
          <ArrowLeft size={18} aria-hidden="true" />
        </button>
        <div className="min-w-0">
          <h2 className="truncate text-[15px] font-bold text-slate-900">{isPart ? title : section.label}</h2>
          {isPart && <p className="truncate text-[12.5px] text-slate-500">{section.label}</p>}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        {!isPart && section.hint && <p className="mb-5 text-[13px] text-slate-500">{section.hint}</p>}
        <ContentFields
          key={`${key} ${shownPath.join(" ")}`}
          value={isPart ? inner : value}
          original={originalAt(section.value, shownPath)}
          isEntry={Boolean(entry)}
          onChange={(next) => onEdit(key, (old) => setAt(old, shownPath, next), true)}
        />
        {!isPart && JSON.stringify(value) !== JSON.stringify(section.value) && (
          <button
            type="button"
            onClick={() => onEdit(key, () => section.value)}
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl px-1 text-[13px] font-semibold text-slate-500 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <RotateCcw size={15} aria-hidden="true" /> Go back to the original texts and pictures
          </button>
        )}
      </div>
    </div>
  );
};

/** Right side of the website editor: the sections of the page, or the fields of what is being edited (`part`). */
const EditorPanel = ({ page, part, valueOf, drafts, onOpen, onClose, onEdit }) => (
  <>
    <datalist id="content-pages">
      {PAGE_LINKS.map(({ value, label }) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </datalist>
    {part ? (
      <PartForm part={part} value={valueOf(part.key)} onOpen={onOpen} onClose={onClose} onEdit={onEdit} />
    ) : (
      <div className="h-full space-y-6 overflow-y-auto p-3 pb-8">
        <p className="rounded-xl bg-indigo-50 px-4 py-3 text-[13px] leading-relaxed text-indigo-900">
          Click a text on the page to type, or a picture to change it. Nothing is live until you publish.
        </p>
        <SectionList title={page?.label || "This page"} keys={page?.sections || []} valueOf={valueOf} drafts={drafts} onOpen={onOpen} onEdit={onEdit} />
        <SectionList title="On every page" keys={SHARED_SECTIONS} valueOf={valueOf} drafts={drafts} onOpen={onOpen} onEdit={onEdit} />
      </div>
    )}
  </>
);

export default EditorPanel;
