import express from "express";
const router = express.Router({ mergeParams: true });

//all imports
import wrapasync from '../utils/wrapAsync.js';
import { validateReview, isLoggedIn, isReviewAuthor } from "../middleware.js";
import reviewController from "../controllers/review.js";



// post review
router.post("/", isLoggedIn, validateReview, wrapasync(reviewController.createReview));

//delete review
// isLoggedIn      → authentication (req.user must exist before ownership check)
// isReviewAuthor  → resource-level authorization (only the author may delete)
router.delete("/:reviewId", isLoggedIn, wrapasync(isReviewAuthor), wrapasync(reviewController.deleteReview));


export default router;

