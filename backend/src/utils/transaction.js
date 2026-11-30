// Transactions live in the database layer; re-exported here so services keep one import path.
// `work(session)` receives the transaction's client: pass it to every repository call inside.
const { withTransaction } = require('../db');

module.exports = { withTransaction };
