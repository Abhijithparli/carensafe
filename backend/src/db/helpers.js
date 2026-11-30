// Small helpers shared by the repositories

// Drops null / undefined fields (documents read back the way the API has always returned them: absent, not null)
const compact = (object) => {
    if (!object) return object;
    return Object.fromEntries(Object.entries(object).filter(([, value]) => value !== null && value !== undefined));
};

// `null` for an empty / absent JSON object (nothing worth returning)
const compactOrUndefined = (object) => {
    const result = compact(object);
    return result && Object.keys(result).length > 0 ? result : undefined;
};

// User search text matched literally inside ILIKE (never as a pattern)
const escapeLike = (text) => String(text).replace(/[\\%_]/g, '\\$&');
const containsPattern = (text) => `%${escapeLike(text)}%`;

const paginated = (data, total, page, limit) => ({ data, total, page, limit, totalPages: Math.ceil(total / limit) });

const offsetOf = (page, limit) => (Math.max(1, page) - 1) * limit;

// Builds "SET col = $n, ..." from `data` for the allowed { field: column } map; unknown fields are ignored
const buildSet = (data, columns, params) => {
    const assignments = [];
    for (const [field, column] of Object.entries(columns)) {
        if (data[field] === undefined) continue;
        params.push(data[field]);
        assignments.push(`${column} = $${params.length}`);
    }
    return assignments;
};

// ObjectId-format id generated in JS (for ids inside JSON values, e.g. variant images); tables use gen_object_id()
const newObjectId = () =>
    Math.floor(Date.now() / 1000).toString(16).padStart(8, '0') + require('node:crypto').randomBytes(8).toString('hex');

module.exports = { compact, compactOrUndefined, escapeLike, containsPattern, paginated, offsetOf, buildSet, newObjectId };
