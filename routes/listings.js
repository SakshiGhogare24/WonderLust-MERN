import express from "express";
const router = express.Router();

//all imports
import wrapasync from '../utils/wrapAsync.js';
import { isLoggedIn, isListingOwner } from "../middleware.js";
import listingController from "../controllers/listings.js";
import { validateListing } from "../middleware.js";
import multer from 'multer';
import {storage} from "../cloudConfig.js";
const upload = multer({storage });




//index route
router.get("/", listingController.allListings);

//categoryFilter
router.get(
    "/category/:category",
    wrapasync(listingController.filterByCategory)
);

//create new listing (get)
router.get("/new", isLoggedIn, listingController.createListing);

//create new listing (post)
router.post("/", isLoggedIn, upload.single("listing[image]"), validateListing,  wrapasync (listingController.submitListing));



//search(get)
router.get(
    "/search",
    wrapasync(listingController.searchListings)
);


//show route
router.get("/:id", wrapasync(listingController.showListing));

//edit listing (get)
// isLoggedIn  → proves the caller is authenticated
// isListingOwner → proves the caller owns this specific listing
router.get("/:id/edit", isLoggedIn, wrapasync(isListingOwner), wrapasync(listingController.editListing));


 //update listing (put)
// isLoggedIn     → authentication
// isListingOwner → resource-level authorization (must own before updating)
// validateListing → input validation (runs after auth to avoid wasted work)
router.put("/:id", isLoggedIn, wrapasync(isListingOwner), upload.single("listing[image]"), validateListing, wrapasync(listingController.updateListing));


//delete
// isLoggedIn     → authentication
// isListingOwner → resource-level authorization (must own before deleting)
router.delete("/:id", isLoggedIn, wrapasync(isListingOwner), wrapasync(listingController.deleteListing));

export default router;