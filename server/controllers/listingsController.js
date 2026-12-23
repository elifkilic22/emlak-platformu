
const pool = require("../config/db");

const isAdmin = (req) => req.user && req.user.role === "admin";

// Bütün ilanları sayfalı getir
const getAllListings = async (req, res) => {
    try {
        const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
        const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 5));
        const offset = (page - 1) * limit;

        const result = await pool.query(
            `SELECT listings.*, users.full_name AS owner_name FROM listings LEFT JOIN users ON listings.user_id = users.id
             ORDER BY created_at DESC
             LIMIT $1 OFFSET $2`,
            [limit, offset]
        );

        const countResult = await pool.query(
            "SELECT COUNT(*) FROM listings"
        );

        const total = Number(countResult.rows[0].count);

        res.json({
            listings: result.rows,
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalListings: total
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "İlanlar getirilemedi." });
    }
};

// ID'ye göre ilan getir
const getListingById = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            "SELECT listings.*, users.full_name AS owner_name FROM listings LEFT JOIN users ON listings.user_id = users.id WHERE listings.id = $1",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "İlan bulunamadı." });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "İlan getirilemedi." });
    }
};

// Yeni ilan ekle
const createListing = async (req, res) => {
    try {
        const {
            category_id, title, description, price, city,
            district, area_sqm, room_count
        } = req.body;

        if (!title || price === undefined || price === null) {
            return res.status(400).json({
                message: "Başlık ve fiyat zorunludur."
            });
        }

        const result = await pool.query(
            `INSERT INTO listings
            (user_id, category_id, title, description, price,
             city, district, area_sqm, room_count)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING *`,
            [
                req.user.id, category_id || null, title,
                description || null, price, city || null,
                district || null, area_sqm || null, room_count || null
            ]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "İlan oluşturulamadı." });
    }
};

// İlanı tamamen güncelle (PUT)
const updateListing = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            title, description, price, city, district,
            area_sqm, room_count, category_id
        } = req.body;

        if (!title || price === undefined || price === null) {
            return res.status(400).json({
                message: "Başlık ve fiyat zorunludur."
            });
        }

        const result = await pool.query(
            `UPDATE listings
             SET title = $1, description = $2, price = $3,
                 city = $4, district = $5, area_sqm = $6,
                 room_count = $7, category_id = $8
             WHERE id = $9 AND ($10 = TRUE OR user_id = $11)
             RETURNING *`,
            [
                title, description, price, city, district,
                area_sqm, room_count, category_id, id,
                isAdmin(req), req.user.id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "İlan bulunamadı veya size ait değil."
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "İlan güncellenemedi." });
    }
};

// İlanın yalnızca gönderilen alanlarını güncelle (PATCH)
const patchListing = async (req, res) => {
    try {
        const { id } = req.params;

        const allowedFields = {
            title: "title",
            description: "description",
            price: "price",
            city: "city",
            district: "district",
            area_sqm: "area_sqm",
            room_count: "room_count",
            category_id: "category_id"
        };

        const fields = Object.keys(req.body).filter(
            (field) => allowedFields[field]
        );

        if (fields.length === 0) {
            return res.status(400).json({
                message: "Güncellenecek geçerli bir alan gönderilmelidir."
            });
        }

        if (
            req.body.price !== undefined &&
            (Number(req.body.price) <= 0 ||
             !Number.isFinite(Number(req.body.price)))
        ) {
            return res.status(400).json({
                message: "Fiyat sıfırdan büyük bir sayı olmalıdır."
            });
        }

        const values = fields.map((field) => req.body[field]);

        const setClause = fields.map(
            (field, index) => `${allowedFields[field]} = $${index + 1}`
        ).join(", ");

        values.push(id, isAdmin(req), req.user.id);

        const result = await pool.query(
            `UPDATE listings
             SET ${setClause}
             WHERE id = $${fields.length + 1}
             AND ($${fields.length + 2} = TRUE
             OR user_id = $${fields.length + 3})
             RETURNING *`,
            values
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "İlan bulunamadı veya size ait değil."
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "İlan kısmen güncellenemedi." });
    }
};

// İlan sil
const deleteListing = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `DELETE FROM listings
             WHERE id = $1
             AND ($2 = TRUE OR user_id = $3)
             RETURNING *`,
            [id, isAdmin(req), req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "İlan bulunamadı veya size ait değil."
            });
        }

        res.json({ message: "İlan başarıyla silindi." });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "İlan silinemedi." });
    }
};

module.exports = {
    getAllListings,
    getListingById,
    createListing,
    updateListing,
    patchListing,
    deleteListing
};
