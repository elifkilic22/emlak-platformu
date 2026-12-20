
const express = require("express");
const router = express.Router();

const {
    getAllListings,
    getListingById,
    createListing,
    updateListing,
    patchListing,
    deleteListing
} = require("../controllers/listingsController");

const {
    getListingImages,
    uploadListingImages
} = require("../controllers/listingImagesController");

const authMiddleware = require("../middleware/authMiddleware");
const ensureListingOwner = require("../middleware/ensureListingOwner");
const upload = require("../middleware/upload");

// İlanları görüntüleme herkese açık
router.get("/", getAllListings);
router.get("/:id", getListingById);

// İlan fotoğraflarını görüntüleme herkese açık
router.get("/:id/images", getListingImages);

// İlan ekleme, güncelleme ve silme için giriş zorunlu
router.post("/", authMiddleware, createListing);
router.put("/:id", authMiddleware, updateListing);
router.patch("/:id", authMiddleware, patchListing);
router.delete("/:id", authMiddleware, deleteListing);

// Fotoğraf yükleme: giriş ve ilan sahipliği zorunlu
router.post(
    "/:id/images",
    authMiddleware,
    ensureListingOwner,
    upload.array("images", 5),
    uploadListingImages
);

module.exports = router;
