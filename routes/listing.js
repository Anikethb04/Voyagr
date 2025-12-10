const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require("../models/listing.js");
const { isLoggedIn, isOwner, validateListing } = require("../middleware.js");
const listingsController = require("../controllers/listings.js");
const listingController = require("../controllers/listingController.js");
const multer = require("multer");
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });

// ------------------- All Listings Route -------------------
router.route("/")
  .get(wrapAsync(listingController.index))  // Show all listings (use new controller for index)
  .post(
    isLoggedIn,
    upload.single('listing[image]'),  // ✅ multer middleware to handle image upload 
    validateListing,                 
    wrapAsync(listingsController.createListing)
  );

// ------------------- New Listing Form --------------------
router.route("/new")
.get( isLoggedIn, listingsController.renderNewForm );

// ------------------- Single Listing Routes -------------------
router.route("/:id")
  .get(wrapAsync(listingsController.showListing))
  .put(
    isLoggedIn,
    isOwner,
    upload.single('listing[image]'),          
    validateListing,
    wrapAsync(listingsController.updateListing)
  )
  .delete(isLoggedIn, isOwner, wrapAsync(listingsController.destroyListing));

// ------------------- Edit Listing Form -------------------
router.get("/:id/edit",
  isLoggedIn,
  isOwner,
  wrapAsync(listingsController.renderEditForm)
);

module.exports = router;
