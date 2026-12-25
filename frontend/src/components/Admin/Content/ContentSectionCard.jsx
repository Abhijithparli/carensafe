import { useState } from "react";
import toast from "react-hot-toast";
import { ChevronDown, ExternalLink, Loader2, RotateCcw } from "lucide-react";
import { useResetContent, useSaveContent } from "../../../hooks/Admin/ContentHooks";
import { contentProblem } from "../../../utils/contentForm";
import { getErrorMessage } from "../../../utils/errorMessage";
import ConfirmDialog from "../../common/ConfirmDialog";
import { StatusPill } from "../adminUi";
import { ADMIN_CARD, ADMIN_PRIMARY_BUTTON, ADMIN_SECONDARY_BUTTON } from "../Orders/adminOrderStyles";
import ContentFields from "./ContentFields";

/** One section of a page. `draft` is the unsaved version (undefined = no changes); `saved` is what the website shows now. */
const ContentSectionCard = ({ sectionKey, section, path, saved, isEdited, draft, onDraft, isOpen, onToggle }) => {
  const [isConfirming, setIsConfirming] = useState(false);
  const save = useSaveContent();
  const reset = useResetContent();
  const value = draft ?? saved;
  const isDirty = draft !== undefined;
  // Typing a change back is the same as having no changes
  const handleChange = (next) => onDraft(JSON.stringify(next) === JSON.stringify(saved) ? undefined : next);
  const panelId = `content-${sectionKey}`;

  const handleSave = (event) => {
    event.preventDefault();
    const problem = contentProblem(section.value, value);
    if (problem) {
      toast.error(problem);
      return;
    }
    save.mutate(
      { key: sectionKey, value },
      {
        onSuccess: () => {
          onDraft(undefined);
          toast.success(`${section.label}: changes are live`);
        },
        onError: (error) => toast.error(getErrorMessage(error, "Couldn't save the changes. Please try again.")),
      }
    );
  };

  const handleReset = () =>
    reset.mutate(sectionKey, {
      onSuccess: () => {
        onDraft(undefined);
        toast.success(`${section.label}: original restored`);
      },
      onError: (error) => toast.error(getErrorMessage(error, "Couldn't restore the original. Please try again.")),
      onSettled: () => setIsConfirming(false),
    });

  return (
    <section className={ADMIN_CARD}>
      <h2>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex w-full items-center gap-3 rounded-2xl px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <span className="min-w-0 flex-1 text-[15px] font-bold text-slate-900">{section.label}</span>
          {isDirty ? <StatusPill tone="amber">Not saved</StatusPill> : isEdited && <StatusPill tone="green">Edited</StatusPill>}
          <ChevronDown size={18} aria-hidden="true" className={`flex-shrink-0 text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
        </button>
      </h2>
      {isOpen && (
        <form id={panelId} onSubmit={handleSave} noValidate className="border-t border-slate-100 p-5">
          {section.hint && <p className="mb-5 text-[13px] text-slate-500">{section.hint}</p>}
          <fieldset disabled={save.isPending || reset.isPending} className="min-w-0">
            <ContentFields value={value} original={section.value} onChange={handleChange} />
          </fieldset>
          <div className="sticky bottom-0 -mx-5 -mb-5 mt-6 flex flex-wrap items-center gap-2.5 rounded-b-2xl border-t border-slate-100 bg-white/95 px-5 py-4 backdrop-blur">
            <button type="submit" disabled={!isDirty || save.isPending} className={ADMIN_PRIMARY_BUTTON}>
              {save.isPending && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
              Save changes
            </button>
            {isDirty && (
              <button type="button" onClick={() => onDraft(undefined)} disabled={save.isPending} className={ADMIN_SECONDARY_BUTTON}>
                Discard
              </button>
            )}
            <a href={path} target="_blank" rel="noopener noreferrer" className={ADMIN_SECONDARY_BUTTON}>
              View page <ExternalLink size={15} aria-hidden="true" />
            </a>
            {isEdited && (
              <button
                type="button"
                onClick={() => setIsConfirming(true)}
                className="inline-flex h-11 items-center gap-2 rounded-xl px-3 text-[14px] font-semibold text-slate-500 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:ml-auto"
              >
                <RotateCcw size={15} aria-hidden="true" /> Restore original
              </button>
            )}
          </div>
        </form>
      )}
      <ConfirmDialog
        open={isConfirming}
        title="Restore the original?"
        description={`Your changes to “${section.label}” will be removed and the website shows the original texts and pictures again.`}
        confirmLabel="Restore original"
        isPending={reset.isPending}
        onConfirm={handleReset}
        onCancel={() => setIsConfirming(false)}
      />
    </section>
  );
};

export default ContentSectionCard;
