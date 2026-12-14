
const pool = require("../config/db");
const fs = require("fs/promises");
const path = require("path");

// Yüklenmiş dosyaları hata durumunda temizle
const removeUploadedFiles = async (files) => {
    for (const file of files || []) {
        try {
            await fs.unlink(file.path);
        } catch (error) {
            console.error("Dosya temizlenemedi:", error.message);
        }
    }
};

// İlanın fotoğraflarını getir
const getListingImages = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `SELECT id, listing_id, image_path, created_at
             FROM listing_images
             WHERE listing_id = $1
             ORDER BY created_at ASC`,
            [id]
        );

        res.json(result.rows);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Fotoğraflar getirilemedi."
        });
    }
};

// İlanın fotoğraflarını yükle ve kaydet
const uploadListingImages = async (req, res) => {
    let client;
    let transactionStarted = false;

    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                message: "Lütfen en az bir fotoğraf seçin."
            });
        }

        const { id } = req.params;

        client = await pool.connect();
        await client.query("BEGIN");
        transactionStarted = true;

        // Aynı ilana eş zamanlı yüklemeleri sıraya al
        await client.query(
            "SELECT id FROM listings WHERE id = $1 FOR UPDATE",
            [id]
        );

        const countResult = await client.query(
            "SELECT COUNT(*) FROM listing_images WHERE listing_id = $1",
            [id]
        );

        const currentCount = Number(countResult.rows[0].count);

        if (currentCount + req.files.length > 5) {
            await client.query("ROLLBACK");
            transactionStarted = false;
            await removeUploadedFiles(req.files);

            return res.status(400).json({
                message: "Bir ilana en fazla 5 fotoğraf ekleyebilirsiniz."
            });
        }

        const savedImages = [];

        for (const file of req.files) {
            const imagePath = `/uploads/${file.filename}`;

            const result = await client.query(
                `INSERT INTO listing_images (listing_id, image_path)
                 VALUES ($1, $2)
                 RETURNING *`,
                [id, imagePath]
            );

            savedImages.push(result.rows[0]);
        }

        await client.query("COMMIT");
        transactionStarted = false;

        res.status(201).json({
            message: "Fotoğraflar başarıyla yüklendi.",
            images: savedImages
        });
    } catch (error) {
        if (client && transactionStarted) {
            await client.query("ROLLBACK");
        }

        await removeUploadedFiles(req.files);

        console.error(error.message);
        res.status(500).json({
            message: "Fotoğraflar kaydedilemedi."
        });
    } finally {
        if (client) {
            client.release();
        }
    }
};

module.exports = {
    getListingImages,
    uploadListingImages
};
