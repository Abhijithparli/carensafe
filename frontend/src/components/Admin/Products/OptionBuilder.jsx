import { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { ADMIN_INPUT, ADMIN_SECONDARY_BUTTON } from "../Orders/adminOrderStyles";
import { Field, FieldError } from "../adminUi";
import { MAX_CHOICES, MAX_GROUPS, hasChoice } from "../../../utils/variantOptions";

const NAME_EXAMPLES = ["e.g. Type", "e.g. Pack", "e.g. Flow"];
const CHOICE_EXAMPLES = ["Herbal Cooling", "Mixed Sizes", "Heavy flow"];

// Choices as removable chips; Enter, a comma or leaving the field adds what was typed
const ChoiceInput = ({ label, values, placeholder, onChange }) => {
  const [draft, setDraft] = useState("");

  const commit = (text) => {
    const next = [...values];
    text.split(",").map((part) => part.replace(/\s+/g, " ").trim()).filter(Boolean).forEach((part) => {
      if (!hasChoice(next, part) && next.length < MAX_CHOICES) next.push(part);
    });
    if (next.length !== values.length) onChange(next);
    setDraft("");
  };

  return (
    <div className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-xl border border-slate-300/80 bg-white px-2 py-1.5 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10">
      {values.map((value) => (
        <span key={value} className="inline-flex h-8 items-center gap-1 rounded-lg bg-indigo-50 pl-2.5 pr-1 text-[13px] font-semibold text-indigo-700">
          {value}
          <button
            type="button"
            onClick={() => onChange(values.filter((other) => other !== value))}
            aria-label={`Remove ${value}`}
            className="flex h-6 w-6 items-center justify-center rounded-md text-indigo-400 hover:bg-indigo-100 hover:text-indigo-700"
          >
            <X size={13} aria-hidden="true" />
          </button>
        </span>
      ))}
      <input
        value={draft}
        aria-label={label}
        maxLength={200}
        onChange={(e) => (e.target.value.includes(",") ? commit(e.target.value) : setDraft(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit(draft);
          } else if (e.key === "Backspace" && !draft && values.length > 0) onChange(values.slice(0, -1));
        }}
        onBlur={() => draft && commit(draft)}
        placeholder={values.length === 0 ? placeholder : "Add another…"}
        className="h-8 min-w-[140px] flex-1 bg-transparent px-1.5 text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none"
      />
    </div>
  );
};

/** The options customers choose from. groups: [{ id, name, values }]. */
const OptionBuilder = ({ groups, onChange, newGroup, errors = {} }) => {
  const update = (id, change) => onChange(groups.map((group) => (group.id === id ? { ...group, ...change } : group)));

  return (
    <div className="flex flex-col gap-4">
      {groups.map((group, index) => (
        <div key={group.id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
          <div className="grid gap-4 md:grid-cols-[minmax(0,220px)_minmax(0,1fr)_auto] md:items-start">
            <Field label={`Option ${index + 1} name`}>
              <input
                value={group.name}
                maxLength={60}
                aria-invalid={Boolean(errors[group.id])}
                onChange={(e) => update(group.id, { name: e.target.value })}
                placeholder={NAME_EXAMPLES[index]}
                className={ADMIN_INPUT}
              />
            </Field>
            <div>
              <p className="mb-1.5 text-[13px] font-semibold text-slate-700">Choices</p>
              <ChoiceInput
                label={`Choices for option ${index + 1}`}
                values={group.values}
                onChange={(values) => update(group.id, { values })}
                placeholder={`Type a choice and press Enter, e.g. ${CHOICE_EXAMPLES[index]}`}
              />
            </div>
            {groups.length > 1 && (
              <button
                type="button"
                onClick={() => onChange(groups.filter((other) => other.id !== group.id))}
                aria-label={`Remove option ${index + 1}`}
                className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 md:mt-[26px]"
              >
                <Trash2 size={17} aria-hidden="true" />
              </button>
            )}
          </div>
          {errors[group.id] && <FieldError>{errors[group.id]}</FieldError>}
        </div>
      ))}
      {groups.length < MAX_GROUPS && (
        <button type="button" onClick={() => onChange([...groups, newGroup()])} className={`${ADMIN_SECONDARY_BUTTON} self-start`}>
          <Plus size={16} aria-hidden="true" /> Add another option
        </button>
      )}
    </div>
  );
};

export default OptionBuilder;
