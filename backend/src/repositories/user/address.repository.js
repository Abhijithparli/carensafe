const { query, withTransaction } = require('../../db');
const { compact, buildSet } = require('../../db/helpers');

const COLUMNS = {
    fullName: 'full_name',
    phone: 'phone',
    line1: 'line1',
    line2: 'line2',
    landmark: 'landmark',
    city: 'city',
    district: 'district',
    state: 'state',
    pincode: 'pincode',
    country: 'country',
    type: 'type',
    isDefault: 'is_default',
    longitude: 'longitude',
    latitude: 'latitude',
    formattedAddress: 'formatted_address'
};

// The map pin is returned as GeoJSON (coordinates [longitude, latitude]), as the API always has
const toAddress = (row) =>
    row
        ? compact({
            _id: row.id,
            user: row.user_id,
            fullName: row.full_name,
            phone: row.phone,
            line1: row.line1,
            line2: row.line2,
            landmark: row.landmark,
            city: row.city,
            district: row.district,
            state: row.state,
            pincode: row.pincode,
            country: row.country,
            type: row.type,
            isDefault: row.is_default,
            location: row.longitude !== null && row.latitude !== null ? { type: 'Point', coordinates: [row.longitude, row.latitude] } : null,
            formattedAddress: row.formatted_address,
            createdAt: row.created_at,
            updatedAt: row.updated_at
        })
        : null;

// { ..., location: { coordinates: [lng, lat] } } → column values
const toColumns = (data) => {
    const { location, ...rest } = data;
    if (location?.coordinates?.length === 2) {
        rest.longitude = Number(location.coordinates[0]);
        rest.latitude = Number(location.coordinates[1]);
    }
    return rest;
};

const ORDER = 'ORDER BY is_default DESC, created_at DESC, id DESC';

// Every query is scoped to the user, so another user's address id simply isn't found
class AddressRepository {
    runInTransaction(work) {
        return withTransaction(work);
    }

    // Default first, then newest
    async findByUser(userId) {
        const { rows } = await query(`SELECT * FROM addresses WHERE user_id = $1 ${ORDER}`, [String(userId)]);
        return rows.map(toAddress);
    }

    async findOwn(userId, addressId, session) {
        const { rows } = await query('SELECT * FROM addresses WHERE id = $1 AND user_id = $2', [String(addressId), String(userId)], session);
        return toAddress(rows[0]);
    }

    async countByUser(userId) {
        const { rows } = await query('SELECT count(*) AS total FROM addresses WHERE user_id = $1', [String(userId)]);
        return rows[0].total;
    }

    async create(addressData, session) {
        const data = toColumns(addressData);
        const fields = Object.keys(COLUMNS).filter((field) => data[field] !== undefined);
        const params = [String(addressData.user), ...fields.map((field) => data[field])];
        const { rows } = await query(
            `INSERT INTO addresses (user_id, ${fields.map((field) => COLUMNS[field]).join(', ')})
             VALUES (${params.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING *`,
            params,
            session
        );
        return toAddress(rows[0]);
    }

    async updateOwn(userId, addressId, updateData, session) {
        const params = [String(addressId), String(userId)];
        const assignments = buildSet(toColumns(updateData), COLUMNS, params);
        if (assignments.length === 0) return this.findOwn(userId, addressId, session);
        const { rows } = await query(
            `UPDATE addresses SET ${assignments.join(', ')} WHERE id = $1 AND user_id = $2 RETURNING *`,
            params,
            session
        );
        return toAddress(rows[0]);
    }

    async unsetDefault(userId, session) {
        await query('UPDATE addresses SET is_default = false WHERE user_id = $1 AND is_default', [String(userId)], session);
    }

    async deleteOwn(userId, addressId, session) {
        const { rows } = await query('DELETE FROM addresses WHERE id = $1 AND user_id = $2 RETURNING *', [String(addressId), String(userId)], session);
        return toAddress(rows[0]);
    }

    async findLatestUpdated(userId, session) {
        const { rows } = await query(
            'SELECT * FROM addresses WHERE user_id = $1 ORDER BY updated_at DESC, id DESC LIMIT 1',
            [String(userId)],
            session
        );
        return toAddress(rows[0]);
    }
}

module.exports = new AddressRepository();
