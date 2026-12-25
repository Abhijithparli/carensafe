// Changes to one part of a section's content, by its path: ["cards", 0, "title"]. Nothing is changed in place.

export const getAt = (value, path) => path.reduce((inner, step) => inner?.[step], value);

export const setAt = (value, path, next) => {
  if (path.length === 0) return next;
  const [step, ...rest] = path;
  if (Array.isArray(value)) return value.map((entry, index) => (index === step ? setAt(entry, rest, next) : entry));
  return { ...value, [step]: setAt(value[step], rest, next) };
};

// The original of a part: entries of a list are shaped like its first one
export const originalAt = (original, path) => path.reduce((inner, step) => (typeof step === "number" ? inner?.[0] : inner?.[step]), original);

/** Path of the innermost list entry a part belongs to, or null */
export const entryPath = (path) => {
  const end = path.findLastIndex((step) => typeof step === "number");
  return end < 0 ? null : path.slice(0, end + 1);
};

const editList = (value, path, edit) => {
  const listPath = path.slice(0, -1);
  return setAt(value, listPath, edit([...getAt(value, listPath)], path.at(-1)));
};

export const moveEntry = (value, path, step) =>
  editList(value, path, (list, index) => {
    if (index + step < 0 || index + step >= list.length) return list;
    [list[index], list[index + step]] = [list[index + step], list[index]];
    return list;
  });

export const copyEntry = (value, path) => editList(value, path, (list, index) => list.toSpliced(index + 1, 0, list[index]));

export const removeEntry = (value, path) => editList(value, path, (list, index) => list.toSpliced(index, 1));
