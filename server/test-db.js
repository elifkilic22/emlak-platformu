const pool = require("./config/db");

async function testConnection() {
    try {
        const result = await pool.query(
            "SELECT current_database()"
        );

        console.log("Veritabanı bağlantısı başarılı!");
        console.log(
            "Bağlı veritabanı:",
            result.rows[0].current_database
        );
    } catch (error) {
        console.error("Bağlantı hatası:", error.message);
    } finally {
        await pool.end();
    }
}

testConnection();
