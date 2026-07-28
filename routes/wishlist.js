import express from "express";
import wrapAsync from "../utils/wrapAsync.js";
import { isLoggedIn } from "../middleware.js";
import wishlistController from "../controllers/wishlist.js";

const router = express.Router();


// GET    /wishlist              → Show user's wishlist page (login required)
router.get("/", isLoggedIn, wrapAsync(wishlistController.showWishlist));

// POST   /wishlist/:listingId  → Save listing to wishlist   (login required)
// DELETE /wishlist/:listingId  → Remove listing from wishlist (login required)
router.route("/:listingId")
    .post(isLoggedIn, wrapAsync(wishlistController.saveToWishlist))
    .delete(isLoggedIn, wrapAsync(wishlistController.removeFromWishlist));


export default router;
