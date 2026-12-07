
const pool = require("../config/db");

// Bütün ilanları getir
const getAllListings = async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM listings ORDER BY created_at DESC"
        );

        res.json(result.rows);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "İlanlar getirilemedi."
        });
    }
};

// ID'ye göre ilan getir
const getListingById = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            "SELECT * FROM listings WHERE id = $1",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "İlan bulunamadı."
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "İlan getirilemedi."
        });
    }
};

// Yeni ilan ekle
const createListing = async (req, res) => {
    try {
        const {
            user_id,
            category_id,
            title,
            description,
            price,
            city,
            district,
            area_sqm,
            room_count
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
                user_id || null,
                category_id || null,
                title,
                description || null,
                price,
                city || null,
                district || null,
                area_sqm || null,
                room_count || null
            ]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "İlan oluşturulamadı."
        });
    }
};

// İlan güncelle
const updateListing = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            title,
            description,
            price,
            city,
            district,
            area_sqm,
            room_count,
            category_id
        } = req.body;

        const result = await pool.query(
            `UPDATE listings
             SET title = $1,
                 description = $2,
                 price = $3,
                 city = $4,
                 district = $5,
                 area_sqm = $6,
                 room_count = $7,
                 category_id = $8
             WHERE id = $9
             RETURNING *`,
            [
                title,
                description,
                price,
                city,
                district,
                area_sqm,
                room_count,
                category_id,
                id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Güncellenecek ilan bulunamadı."
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "İlan güncellenemedi."
        });
    }
};

// İlan sil
const deleteListing = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            "DELETE FROM listings WHERE id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Silinecek ilan bulunamadı."
            });
        }

        res.json({
            message: "İlan başarıyla silindi."
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "İlan silinemedi."
        });
    }
};

module.exports = {
    getAllListings,
    getListingById,
    createListing,
    updateListing,
    deleteListing
};
