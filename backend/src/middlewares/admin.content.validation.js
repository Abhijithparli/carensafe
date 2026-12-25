const Joi = require('joi');

const LIMITS = { depth: 6, nodes: 2000, textLength: 6000, bytes: 90 * 1024 };
const FIELD_NAME = /^[A-Za-z][A-Za-z0-9]{0,39}$/;
// Links and pictures are plain strings too: never let one carry a script (browsers ignore spaces / control characters in front)
// eslint-disable-next-line no-control-regex
const UNSAFE_URL = /^[\u0000-\u0020]*(j\s*a\s*v\s*a\s*s\s*c\s*r\s*i\s*p\s*t|v\s*b\s*s\s*c\s*r\s*i\s*p\s*t|d\s*a\s*t\s*a)\s*:/i;

// Section content is texts, switches, lists and groups of them. Returns what's wrong, or null.
const findProblem = (value, state, depth = 0) => {
    state.nodes += 1;
    if (state.nodes > LIMITS.nodes) return 'This section has too many entries';
    if (depth > LIMITS.depth) return 'This section is nested too deeply';
    if (typeof value === 'boolean') return null;
    if (typeof value === 'string') {
        if (value.length > LIMITS.textLength) return `A text can have at most ${LIMITS.textLength} characters`;
        return UNSAFE_URL.test(value) ? 'That link is not allowed' : null;
    }
    if (Array.isArray(value)) {
        for (const item of value) {
            const problem = findProblem(item, state, depth + 1);
            if (problem) return problem;
        }
        return null;
    }
    if (value && typeof value === 'object') {
        for (const [name, item] of Object.entries(value)) {
            if (!FIELD_NAME.test(name)) return 'Invalid field name';
            const problem = findProblem(item, state, depth + 1);
            if (problem) return problem;
        }
        return null;
    }
    return 'Only texts, switches and lists can be saved';
};

const keySchema = Joi.string().max(80).pattern(/^[a-z][a-z0-9-]*(\.[A-Za-z0-9-]+)+$/).required()
    .messages({ '*': 'Unknown website section' });

const validateContentKey = (req, res, next) => {
    const { error } = keySchema.validate(req.params.key);
    if (error) return res.status(400).json({ success: false, message: error.details[0].message });
    next();
};

const validateContentValue = (req, res, next) => {
    const value = req.body?.value;
    let problem = null;
    if (!value || typeof value !== 'object' || Array.isArray(value)) problem = 'Section content is required';
    else if (Buffer.byteLength(JSON.stringify(value)) > LIMITS.bytes) problem = 'This section is too long';
    else problem = findProblem(value, { nodes: 0 });
    if (problem) return res.status(400).json({ success: false, message: problem });
    next();
};

module.exports = { validateContentKey, validateContentValue };
