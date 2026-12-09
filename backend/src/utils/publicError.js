/**
 * The message an API response may show for `error`. Errors the code raised on purpose carry a statusCode (httpError)
 * and their message is meant for the client. Anything else (database / driver errors, bugs) is logged in full and
 * answered with a generic message, so SQL, constraint names or stack details never reach the client.
 */
const publicMessage = (error, fallback = 'Internal Server Error') => {
    if (error?.statusCode && error.message) return error.message;
    console.error('[Unexpected error]', error);
    return fallback;
};

module.exports = { publicMessage };
