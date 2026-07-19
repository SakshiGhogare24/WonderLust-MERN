import { reviewSchema,listingSchema } from "./schema.js";
import ExpressError from "./utils/ExpressError.js";


export const isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        req.session.redirectUrl = req.originalUrl;
        req.flash("error", "You must be logged in to create a listing");
        return res.redirect("/user/login");
    }
    next();
};

export const saveRedirectUrl = (req, res, next) => {
    console.log("Saved Redirect URL:", req.session.redirectUrl);

    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
        delete req.session.redirectUrl;
    }

    next();
};


export const validateListing = (req, res, next) => {
    const { error } = listingSchema.validate(req.body);

    if (error) {
        throw new ExpressError(400, error.message);
    }

    next();
};


export const validateReview = (req, res, next) => {
    const { error } = reviewSchema.validate(req.body);

    if (error) {
        let errMsg = error.details.map(el => el.message).join(", ");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
};

export const isReviewAuthor = (req, res, next) => {
    const { reviewId } = req.params;
   let review = Review.findById(reviewId);
   if (!review.author.equals(res.locals.currentUser._id)) {
       req.flash("error", "You are not author of this review");
       return res.redirect(`/listings/${id}`);
   }
   next();
};