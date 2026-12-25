// Pure rules for products sold in option combinations (products.options × product_variants.option_values)

const MAX_GROUPS = 3;
const MAX_VALUES = 12;
const MAX_COMBINATIONS = 60;
const MAX_LABEL = 60;

const badRequest = (message) => {
    const error = new Error(message);
    error.statusCode = 400;
    return error;
};

const cleanLabel = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
const sameLabel = (a, b) => cleanLabel(a).toLowerCase() === cleanLabel(b).toLowerCase();
const hasDuplicates = (labels) => new Set(labels.map((label) => label.toLowerCase())).size !== labels.length;

// Raw request value → [{ name, values }], or throws a 400
const normalizeOptions = (raw) => {
    if (!Array.isArray(raw) || raw.length === 0) throw badRequest('Add at least one option, e.g. Type.');
    if (raw.length > MAX_GROUPS) throw badRequest(`A product can have at most ${MAX_GROUPS} options.`);
    const options = raw.map((group) => {
        const name = cleanLabel(group?.name);
        if (!name) throw badRequest('Every option needs a name, e.g. Type.');
        const values = Array.isArray(group.values) ? group.values.map(cleanLabel).filter(Boolean) : [];
        if (values.length === 0) throw badRequest(`Add at least one choice for "${name}".`);
        if (values.length > MAX_VALUES) throw badRequest(`"${name}" can have at most ${MAX_VALUES} choices.`);
        if (hasDuplicates(values)) throw badRequest(`"${name}" has the same choice twice.`);
        if ([name, ...values].some((label) => label.length > MAX_LABEL)) {
            throw badRequest(`Option names and choices can be at most ${MAX_LABEL} characters.`);
        }
        return { name, values };
    });
    if (hasDuplicates(options.map((group) => group.name))) throw badRequest('Two options have the same name.');
    return options;
};

// One value per group, each a known choice; returned with the group's own spelling
const matchCombination = (options, raw) => {
    if (!Array.isArray(raw) || raw.length !== options.length) throw badRequest('Each combination needs one choice per option.');
    return options.map((group, index) => {
        const value = group.values.find((known) => sameLabel(known, raw[index]));
        if (!value) throw badRequest(`"${cleanLabel(raw[index])}" is not a choice of "${group.name}".`);
        return value;
    });
};

const combinationKey = (values) => values.join('\u0000');

// "Family Combo Pack (Herbal Cooling, Mixed Sizes)": starts with the product name like every variant name, so carts,
// orders, emails and invoices show it without any special case
const combinationName = (productName, values) => `${cleanLabel(productName)} (${values.join(', ')})`;

const SIZE = 'XXXL|XXL|XL|XS|S|M|L';

// Sizes for the shop's size filter: "L 20 + XL 10 = 30 Nos." → "L/XL"; else a choice that is a size ("XL-Size") → "XL"
const deriveSize = (contents, values = []) => {
    const inContents = String(contents || '').match(new RegExp(`\\b(${SIZE})\\b`, 'g')) || [];
    const found = inContents.length > 0
        ? inContents
        : values.map((value) => value.match(new RegExp(`^(${SIZE})([\\s-]*size)?$`, 'i'))?.[1]?.toUpperCase()).filter(Boolean);
    return [...new Set(found)].join('/');
};

// "L 20 + XL 10 + XXL 10 = 40 Nos." → 40; null when no count is written
const derivePieces = (contents) => {
    const match = String(contents || '').match(/(\d+)\s*(?:nos|pcs|pieces|pads)\b/i);
    return match && Number(match[1]) > 0 ? Number(match[1]) : null;
};

module.exports = {
    MAX_COMBINATIONS,
    cleanLabel,
    sameLabel,
    normalizeOptions,
    matchCombination,
    combinationKey,
    combinationName,
    deriveSize,
    derivePieces
};
