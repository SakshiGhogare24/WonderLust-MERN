import User from "../models/user.js";


// GET /wishlist
// Fetches the logged-in user document and populates the wishlist array
// so that complete Listing documents are available in the template.
const showWishlist = async (req, res) => {
    const userWithWishlist = await User.findById(req.user._id).populate("wishlist");
    res.render("wishlist/index", { wishlist: userWithWishlist.wishlist });
};



// POST /wishlist/:listingId
// Adds the listing to the logged-in user's wishlist.
// $addToSet guarantees no duplicate entries even on repeated requests.
const saveToWishlist = async (req, res) => {
    const { listingId } = req.params;

    await User.findByIdAndUpdate(
        req.user._id,
        { $addToSet: { wishlist: listingId } }
    );

    req.flash("success", "Listing saved to your wishlist ❤️");
    res.redirect(`/listings/${listingId}`);
};


// DELETE /wishlist/:listingId
// Removes the listing from the logged-in user's wishlist.
// $pull is a no-op when the id is not present — safe to call repeatedly.
// Supports an optional ?redirectTo= query param so callers can control
// where the user lands after removal (e.g. wishlist page vs. listing page).
const removeFromWishlist = async (req, res) => {
    const { listingId } = req.params;
    const redirectTo = req.query.redirectTo || `/listings/${listingId}`;

    await User.findByIdAndUpdate(
        req.user._id,
        { $pull: { wishlist: listingId } }
    );

    req.flash("success", "Listing removed from your wishlist.");
    res.redirect(redirectTo);
};


export default { showWishlist, saveToWishlist, removeFromWishlist };

