import express from "express";
const router = express.Router({ mergeParams: true });

//all imports
import wrapasync from '../utils/wrapAsync.js';
import {validateReview, isLoggedIn } from "../middleware.js";
import reviewController from "../controllers/review.js";



// post review
router.post("/", isLoggedIn, validateReview, wrapasync(reviewController.createReview));

//delete review
router.delete("/:reviewId", isLoggedIn, wrapasync(reviewController.deleteReview));


export default router;

