import { useId, useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from "lucide-react";
import { CONTENT_ICONS } from "../../../content/icons";
import { blankLike, fieldType } from "../../../utils/content";
import { entryTitle, fieldLabel } from "../../../utils/contentForm";
import { Field } from "../adminUi";
import { ADMIN_INPUT, ADMIN_LABEL } from "../Orders/adminOrderStyles";
import ContentImageField from "./ContentImageField";

const LONG_TEXT = `${ADMIN_INPUT} h-auto! py-2.5 leading-relaxed`;
const SMALL_BUTTON =
  "flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500";

const IconField = ({ label, value, onChange }) => (
  <fieldset>
    <legend className={`mb-1.5 ${ADMIN_LABEL}`}>{label}</legend>
    <div className="flex flex-wrap gap-1.5">
      {Object.entries(CONTENT_ICONS).map(([name, Icon]) => (
        <button
          key={name}
          type="button"
          aria-label={fieldLabel(name)}
          aria-pressed={value === name}
          onClick={() => onChange(name)}
          className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
            value === name ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-900"
          }`}
        >
          <Icon size={17} aria-hidden="true" />
        </button>
      ))}
    </div>
  </fieldset>
);

const SwitchField = ({ label, value, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={value}
    onClick={() => onChange(!value)}
    className="flex w-full items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/20"
  >
    <span className={ADMIN_LABEL}>{label}</span>
    <span aria-hidden="true" className={`flex h-6 w-11 flex-shrink-0 items-center rounded-full p-0.5 transition-colors ${value ? "bg-indigo-600" : "bg-slate-300"}`}>
      <span className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${value ? "translate-x-5" : ""}`} />
    </span>
  </button>
);

const ListField = ({ label, value, original, onChange }) => {
  const [open, setOpen] = useState(-1);
  const sample = original[0] ?? "";
  const isText = typeof sample === "string";
  const replace = (index, entry) => onChange(value.map((old, i) => (i === index ? entry : old)));
  const move = (index, step) => {
    const next = [...value];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    onChange(next);
    if (open === index) setOpen(index + step);
    else if (open === index + step) setOpen(index);
  };
  const remove = (index) => {
    onChange(value.filter((_, i) => i !== index));
    setOpen(open === index ? -1 : open > index ? open - 1 : open);
  };
  const add = () => {
    onChange([...value, blankLike(sample)]);
    setOpen(value.length);
  };

  return (
    <fieldset className="min-w-0">
      <legend className={`mb-1.5 ${ADMIN_LABEL}`}>
        {label} <span className="font-normal text-slate-400">({value.length})</span>
      </legend>
      <ul className="space-y-2">
        {value.map((entry, index) => {
          const name = entryTitle(entry, index);
          return (
            <li key={index} className="rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center gap-1 p-1.5 pl-3">
                {isText ? (
                  <input value={entry} onChange={(e) => replace(index, e.target.value)} aria-label={`${label} ${index + 1}`} className={`${ADMIN_INPUT} h-9! min-w-0 flex-1`} />
                ) : (
                  <button
                    type="button"
                    aria-expanded={open === index}
                    onClick={() => setOpen(open === index ? -1 : index)}
                    className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg text-left text-[14px] font-semibold text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    <ChevronDown size={16} aria-hidden="true" className={`flex-shrink-0 text-slate-400 transition-transform ${open === index ? "" : "-rotate-90"}`} />
                    <span className="truncate">{name}</span>
                  </button>
                )}
                <button type="button" aria-label={`Move “${name}” up`} disabled={index === 0} onClick={() => move(index, -1)} className={SMALL_BUTTON}>
                  <ArrowUp size={16} aria-hidden="true" />
                </button>
                <button type="button" aria-label={`Move “${name}” down`} disabled={index === value.length - 1} onClick={() => move(index, 1)} className={SMALL_BUTTON}>
                  <ArrowDown size={16} aria-hidden="true" />
                </button>
                <button type="button" aria-label={`Remove “${name}”`} onClick={() => remove(index)} className={`${SMALL_BUTTON} hover:bg-rose-50! hover:text-rose-600!`}>
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
              {!isText && open === index && (
                <div className="border-t border-slate-100 p-4">
                  <ContentFields value={entry} original={sample} onChange={(next) => replace(index, next)} isEntry />
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <button type="button" onClick={add} className="mt-2 inline-flex h-10 items-center gap-1.5 rounded-xl border border-dashed border-slate-300 px-4 text-[13px] font-semibold text-indigo-600 hover:border-indigo-400 hover:bg-indigo-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
        <Plus size={15} aria-hidden="true" /> Add
      </button>
    </fieldset>
  );
};

const TextField = ({ type, label, value, original, onChange }) => {
  const props = { value, onChange: (e) => onChange(e.target.value) };
  if (type === "link") {
    return (
      <Field label={label} hint="A page of this site such as /shop, or a full web address.">
        <input {...props} list="content-pages" className={ADMIN_INPUT} />
      </Field>
    );
  }
  if (type === "long") {
    return (
      <Field label={label} hint="Leave an empty line between paragraphs. Start a line with “- ” to make a list.">
        <textarea {...props} rows={Math.min(14, 4 + Math.ceil(value.length / 90))} className={LONG_TEXT} />
      </Field>
    );
  }
  const isWide = Math.max(value.length, original.length) > 70;
  return <Field label={label}>{isWide ? <textarea {...props} rows={3} className={LONG_TEXT} /> : <input {...props} className={ADMIN_INPUT} />}</Field>;
};

const GroupField = ({ label, value, original, onChange }) => {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
      <p id={id} className={`mb-3 ${ADMIN_LABEL}`}>
        {label}
      </p>
      <ContentFields value={value} original={original} onChange={onChange} />
    </div>
  );
};

const FIELDS = { icon: IconField, image: ContentImageField, switch: SwitchField, list: ListField, group: GroupField };

/** A form made from the shape of the original content: one input per text, picture, link, icon, switch and list. */
const ContentFields = ({ value, original, onChange, isEntry = false }) => (
  <div className="grid grid-cols-1 gap-5">
    {Object.keys(original).map((name) => {
      const type = fieldType(name, original[name]);
      const Input = FIELDS[type] || TextField;
      return (
        <Input
          key={name}
          type={type}
          label={fieldLabel(name)}
          value={value[name]}
          // In a list the sample is the first entry, whose picture isn't this entry's original
          original={isEntry && type === "image" ? "" : original[name]}
          onChange={(next) => onChange({ ...value, [name]: next })}
        />
      );
    })}
  </div>
);

export default ContentFields;
