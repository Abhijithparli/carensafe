const { query } = require('../../db');

const RETENTION_DAYS = 30;

class ProcessedWebhookEventRepository {
    async exists(eventId) {
        const { rows } = await query('SELECT 1 FROM processed_webhook_events WHERE event_id = $1', [eventId]);
        return rows.length > 0;
    }

    // Fails with a unique violation (processed_webhook_events_pkey) if the event was already recorded
    async create(eventId, event, session) {
        const { rows } = await query(
            'INSERT INTO processed_webhook_events (event_id, event) VALUES ($1, $2) RETURNING *',
            [eventId, event],
            session
        );
        return { eventId: rows[0].event_id, event: rows[0].event, createdAt: rows[0].created_at };
    }

    // Events are kept 30 days (Razorpay stops redelivering long before that)
    async deleteExpired() {
        const { rowCount } = await query(
            `DELETE FROM processed_webhook_events WHERE created_at < now() - make_interval(days => $1)`,
            [RETENTION_DAYS]
        );
        return rowCount;
    }
}

module.exports = new ProcessedWebhookEventRepository();
