const { query } = require('../../db');
const { compact } = require('../../db/helpers');

const toMessage = (row) =>
    compact({
        _id: row.id,
        name: row.name,
        email: row.email,
        phone: row.phone,
        topic: row.topic,
        orderNumber: row.order_number,
        message: row.message,
        user: row.user_id,
        emailSent: row.email_sent,
        status: row.status,
        createdAt: row.created_at,
        updatedAt: row.updated_at
    });

class ContactMessageRepository {
    async create({ name, email, phone, topic, orderNumber, message, user }) {
        const { rows } = await query(
            `INSERT INTO contact_messages (name, email, phone, topic, order_number, message, user_id)
             VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
            [name, email, phone || null, topic, orderNumber || null, message, user ? String(user) : null]
        );
        return toMessage(rows[0]);
    }

    async markEmailSent(messageId) {
        await query('UPDATE contact_messages SET email_sent = true WHERE id = $1', [String(messageId)]);
    }
}

module.exports = new ContactMessageRepository();
