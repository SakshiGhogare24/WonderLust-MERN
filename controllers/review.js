
//imports
import Review from "../models/review.js";
import Listing from "../models/listing.js";
import ExpressError from "../utils/ExpressError.js";


//create a review for a listing
const createReview = async (req, res) => {
    let listing = await Listing.findById(req.params.id);

    if (!listing) {
        throw new ExpressError(404, "Listing not found");
    }

    const review = new Review(req.body.review);
    review.author = req.user._id;

    listing.reviews.push(review);

    await review.save();
    await listing.save();
    req.flash("success", "Review added successfully!");
    res.redirect(`/listings/${listing._id}`);
}


//delete a review for a listing
const deleteReview = async (req, res) => {
    const { id, reviewId } = req.params;

    await Review.findByIdAndDelete(reviewId);

    res.redirect(`/listings/${id}`);
}

//export the functions
export default {
    createReview,
    deleteReview
};