/**
 * Creates an admin account, or makes an existing account an admin and sets its password.
 *
 *   npm run create-admin -- --email admin@example.com --first-name Admin
 *
 * The password is read from the ADMIN_PASSWORD environment variable, or asked for interactively (hidden), so it
 * never ends up in shell history. At least 12 characters.
 */
require('../src/config/envValidation');
const readline = require('node:readline');
const db = require('../src/db');
const passwordUtil = require('../src/utils/password');

const MIN_PASSWORD_LENGTH = 12;

const arg = (name) => {
    const index = process.argv.indexOf(`--${name}`);
    return index > -1 ? process.argv[index + 1] : undefined;
};

const askHidden = (question) =>
    new Promise((resolve) => {
        const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
        rl._writeToOutput = (text) => {
            if (text.includes(question)) rl.output.write(text);
        };
        rl.question(question, (answer) => {
            rl.close();
            process.stdout.write('\n');
            resolve(answer);
        });
    });

const run = async () => {
    const email = (arg('email') || '').trim().toLowerCase();
    const firstName = (arg('first-name') || 'Admin').trim();
    const lastName = (arg('last-name') || '').trim() || null;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Pass a valid --email.');

    const password = process.env.ADMIN_PASSWORD || (await askHidden(`Password for ${email}: `));
    if (!password || password.length < MIN_PASSWORD_LENGTH) {
        throw new Error(`The password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
    }
    const hash = await passwordUtil.hash(password);

    const { rows } = await db.query(
        `INSERT INTO users (first_name, last_name, email, password, auth_provider, is_admin)
         VALUES ($1, $2, $3, $4, 'local', true)
         ON CONFLICT (email) DO UPDATE
            SET password = EXCLUDED.password, is_admin = true, is_blocked = false,
                tokens_valid_after = date_trunc('second', now())
         RETURNING id, (xmax = 0) AS created`,
        [firstName, lastName, email, hash]
    );
    console.log(`${rows[0].created ? 'Created' : 'Updated'} admin ${email} (id ${rows[0].id}).`);
};

run()
    .catch((error) => {
        console.error(error.message);
        process.exitCode = 1;
    })
    .finally(() => db.close());
