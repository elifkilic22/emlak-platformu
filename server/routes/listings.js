
const express = require("express");
const router = express.Router();

const {
    getAllListings,
    getListingById,
    createListing,
    updateListing,
    deleteListing
} = require("../controllers/listingsController");

// Bütün ilanları getir
router.get("/", getAllListings);

// Belirli bir ilanı getir
router.get("/:id", getListingById);

// Yeni ilan oluştur
router.post("/", createListing);

// İlanı güncelle
router.put("/:id", updateListing);

// İlanı sil
router.delete("/:id", deleteListing);

module.exports = router;
