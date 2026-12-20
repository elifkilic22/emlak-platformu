
const pool = require("../config/db");

const ensureListingOwner = async (req, res, next) => {
    try {
        // Admin bütün ilanlarda işlem yapabilir.
        if (req.user && req.user.role === "admin") {
            return next();
        }

        const { id } = req.params;

        const result = await pool.query(
            "SELECT id FROM listings WHERE id = $1 AND user_id = $2",
            [id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "İlan bulunamadı veya bu ilan size ait değil."
            });
        }

        next();
    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            message: "İlan sahipliği kontrol edilemedi."
        });
    }
};

module.exports = ensureListingOwner;
