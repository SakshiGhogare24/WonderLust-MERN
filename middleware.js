import { reviewSchema, listingSchema } from "./schema.js";
import ExpressError from "./utils/ExpressError.js";
import Listing     from "./models/listing.js";
import Review      from "./models/review.js";



export const isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        req.session.redirectUrl = req.originalUrl;
        req.flash("error", "You must be logged in to create a listing");
        return res.redirect("/user/login");
    }
    next();
};


// ─── isHost ──────────────────────────────────────────────────────────────────
/**
 * Middleware that verifies the logged-in user has the "host" role.
 *
 * Security rationale:
 *   • isLoggedIn only proves the caller is authenticated — it says nothing
 *     about their role or what features they may access.
 *   • Host-only routes (dashboard, listings, bookings, profile) expect
 *     host-specific data; allowing a "client" role user in can cause
 *     authorization bypass and runtime crashes when that data is absent.
 *   • req.user.role is set from the database by Passport's deserializeUser,
 *     so it cannot be spoofed via req.body or query params.
 *
 * Placement: must run AFTER isLoggedIn (req.user must exist).
 * Applied to: all /host/* routes EXCEPT GET /host (registration page).
 */
export const isHost = (req, res, next) => {
    if (!req.user || req.user.role !== "host") {
        req.flash("error", "You must become a host to access this page.");
        return res.redirect("/host");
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


// ─── isListingOwner ───────────────────────────────────────────────────────────
/**
 * Middleware that verifies the logged-in user owns the listing they are
 * trying to edit, update, or delete.
 *
 * Security rationale:
 *   • isLoggedIn only proves the caller is authenticated — it says nothing
 *     about which resources they may modify.
 *   • This middleware adds the second layer: resource-level authorization.
 *   • The listing is fetched directly from MongoDB so the owner field is
 *     always authoritative — it cannot be spoofed via req.body or session.
 *   • ObjectId.equals() is used instead of === because two Mongoose ObjectId
 *     instances that represent the same value are never reference-equal.
 *
 * Placement: must run AFTER isLoggedIn (req.user must exist).
 * Applied to: GET /:id/edit, PUT /:id, DELETE /:id
 */
export const isListingOwner = async (req, res, next) => {
    const { id } = req.params;

    // Fetch only the owner field — we don't need the full document.
    // If the listing doesn't exist, throw a proper 404 rather than silently
    // continuing (a non-existent listing has no owner to compare against).
    const listing = await Listing.findById(id);

    if (!listing) {
        throw new ExpressError(404, "Listing not found.");
    }

    // ObjectId comparison — NEVER use === for Mongoose ObjectIds.
    // listing.owner is an ObjectId; req.user._id is also an ObjectId.
    // .equals() compares the underlying 12-byte / hex representation.
    if (!listing.owner.equals(req.user._id)) {
        req.flash("error", "You are not authorized to modify this listing.");
        return res.redirect(`/listings/${id}`);
    }

    // Store the already-fetched listing on the request object so downstream
    // controller functions (editListing, deleteListing) can reuse it without
    // making a second identical DB call.
    res.locals.listing = listing;

    next();
};


// ─── isReviewAuthor ───────────────────────────────────────────────────────────
/**
 * Middleware that verifies the logged-in user is the author of the review
 * they are trying to delete.
 *
 * Bugs fixed from the original implementation:
 *   1. Function was not declared async — await cannot be used in a sync function.
 *   2. Review model was never imported in middleware.js — caused a ReferenceError.
 *   3. Review.findById() was not awaited — review was a Promise object, not a
 *      document; calling .author on a Promise returns undefined and crashes.
 *   4. res.locals.currentUser used instead of req.user — req.user is the
 *      Passport-managed, always-up-to-date reference; res.locals is a template
 *      convenience copy that may lag or be undefined in non-view contexts.
 *   5. Redirect used bare `id` (undefined) instead of req.params.id.
 *   6. Missing 404 guard — if the review was already deleted, .author would
 *      throw on null, silently crashing the middleware chain.
 *
 * Placement: must run AFTER isLoggedIn (req.user must exist).
 * Applied to: DELETE /listings/:id/reviews/:reviewId
 */
export const isReviewAuthor = async (req, res, next) => {
    // reviewId comes from the route param  /:reviewId
    // id        comes from the parent route /listings/:id  (mergeParams: true)
    const { id, reviewId } = req.params;

    // Bug fix #1 + #2 + #3: function is now async and findById is awaited.
    // Bug fix #2: Review model is now imported at the top of this file.
    const review = await Review.findById(reviewId);

    // Bug fix #6: guard against a missing review (already deleted or bad id).
    // A 404 is the correct response — there is no resource to authorize against.
    if (!review) {
        throw new ExpressError(404, "Review not found.");
    }

    // Bug fix #4: use req.user._id — the authoritative Passport identity.
    // ObjectId.equals() is mandatory; === would always return false for two
    // distinct ObjectId instances that represent the same value.
    if (!review.author.equals(req.user._id)) {
        req.flash("error", "You are not authorized to delete this review.");
        // Bug fix #5: use req.params.id, not bare `id` (which was undefined).
        return res.redirect(`/listings/${id}`);
    }

    next();
};