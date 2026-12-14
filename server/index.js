
const express = require("express");
const cors = require("cors");
const pool = require("./config/db");
const listingsRoutes = require("./routes/listings");
const authRoutes = require("./routes/auth");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));
app.use("/api/listings", listingsRoutes);
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
    res.send("Emlak Platformu API çalışıyor!");
});

// PostgreSQL bağlantısını test eden API
app.get("/api/db-test", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT current_database() AS database"
        );

        res.json({
            message: "Veritabanı bağlantısı başarılı!",
            database: result.rows[0].database
        });
    } catch (error) {
        console.error("Veritabanı hatası:", error.message);

        res.status(500).json({
            message: "Veritabanı bağlantısı başarısız."
        });
    }
});

app.listen(PORT, () => {
    console.log(
        `Sunucu http://localhost:${PORT} adresinde çalışıyor.`
    );
});
