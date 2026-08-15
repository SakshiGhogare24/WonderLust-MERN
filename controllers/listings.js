//imports
import Listing from "../models/listing.js";
import Host from "../models/host.js";
import ExpressError from "../utils/ExpressError.js";


//main page for listings
const allListings = async (req, res) => {
    const { category, query, minPrice, maxPrice, city, country, sort } = req.query;
    
    let filter = {};

    if (category) {
        filter.category = category;
    }

    if (query) {
        const safeQuery = escapeRegex(query);
        filter.$or = [
            { title: { $regex: safeQuery, $options: "i" } },
            { location: { $regex: safeQuery, $options: "i" } },
            { country: { $regex: safeQuery, $options: "i" } },
            { description: { $regex: safeQuery, $options: "i" } }
        ];
    }

    if (city) {
        filter.location = { $regex: escapeRegex(city), $options: "i" };
    }

    if (country) {
        filter.country = { $regex: escapeRegex(country), $options: "i" };
    }

    if (minPrice || maxPrice) {
        filter.price = {};
        if (minPrice) filter.price.$gte = Number(minPrice);
        if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    let sortOption = {};
    if (sort === "newest") {
        sortOption = { createdAt: -1 };
    } else if (sort === "oldest") {
        sortOption = { createdAt: 1 };
    } else if (sort === "price_asc") {
        sortOption = { price: 1 };
    } else if (sort === "price_desc") {
        sortOption = { price: -1 };
    } else if (sort === "alpha") {
        sortOption = { title: 1 };
    } else {
        sortOption = { createdAt: -1 }; // Default sort
    }

    const allList = await Listing.find(filter).sort(sortOption);
    res.render("listings/index", { allList, query, category, minPrice, maxPrice, city, country, sort });
}


//categoryFilter
export const filterByCategory = async (req, res) => {
    const { category } = req.params;

    const allList = await Listing.find({ category });

    res.render("listings/index", { allList });
};


//create new listing card (get request)
const createListing = async (req, res) => {
   const allList=await Listing.find({});
   res.render("listings/new", { allList });
}


//create new listing card (post request)
const submitListing = async (req, res) => {
    console.log(req.body);

    let filename= req.file.filename;
    let url= req.file.path;
    
    const listing = new Listing(req.body.listing);
    listing.owner=req.user._id;

    listing.image={filename,url};
    await listing.save();
    req.flash("success", "Listing created successfully!");
    res.redirect("/listings");

}

//searchBar

/**
 * Escapes all regex metacharacters in a string so it can be safely
 * interpolated into a RegExp / MongoDB $regex without altering the
 * pattern's meaning.
 *
 * Characters escaped:  . * + ? ^ $ { } ( ) | [ ] \
 *
 * Why this matters:
 *   Without escaping, an attacker can inject arbitrary regex syntax:
 *     • ".*"              → matches every document (data disclosure)
 *     • "(a+)+$"          → catastrophic backtracking (ReDoS / CPU DoS)
 *     • "[^a]"            → changes the search semantics silently
 *   After escaping, every metacharacter is prefixed with a backslash,
 *   so MongoDB's regex engine treats them as literal characters.
 *   The search still uses $regex for case-insensitive substring matching,
 *   but the user can never alter the pattern's *structure*.
 */
function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const searchListings = async (req, res) => {
    const { query } = req.query;

    // Sanitize: treat the user's input as a literal substring,
    // not as a regex pattern. Case-insensitive flag is preserved.
    const safeQuery = escapeRegex(query);

    const allList = await Listing.find({
        $or: [
            { title: { $regex: safeQuery, $options: "i" } },
            { location: { $regex: safeQuery, $options: "i" } },
            { country: { $regex: safeQuery, $options: "i" } },
            { description: { $regex: safeQuery, $options: "i" } }
        ]
    });

    res.render("listings/index", { allList ,query});
};


//show route for a single listing
const showListing = async (req, res) => {
    const { id } = req.params;

    const listing = await Listing.findById(id)
        .populate({path: "reviews", populate: {path: "author", select: "username"}})
        .populate("owner", "username city country bio _id");

    if (!listing) {
        throw new ExpressError(404, "Listing not found");
    }

    // Fetch the host document for the owner of this listing
    const hostProfile = await Host.findOne({ user: listing.owner._id });

    // Determine wishlist state without an extra DB query.
    // req.user.wishlist is an array of ObjectIds; .some() compares via .toString()
    // to avoid ObjectId reference vs. string mismatch.
    const isSaved = req.user
        ? req.user.wishlist.some(wId => wId.toString() === id)
        : false;

    res.render("listings/show", { listing, isSaved, hostProfile });
}


//edit route for a single listing (get request)
const editListing = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        throw new ExpressError(404, "Listing not found");
    }
    res.render("listings/edit", { listing });
}


//update route for a single listing (put request)
const updateListing = async (req, res) => {
    const { id } = req.params;

    let listing = await Listing.findByIdAndUpdate(
    id,
    { $set: req.body.listing },
    {
        runValidators: true,
        new: true,
    }
);
    
    if(typeof req.file!=="undefined")
    {
    let filename= req.file.filename;
    let url= req.file.path;
    listing.image={filename,url};

    await listing.save();
    }
    res.redirect("/listings");
}



//delete route for a single listing (delete request)
 const deleteListing =  async (req, res) => {
    const { id } = req.params;
    await Listing.findByIdAndDelete(id);
    res.redirect("/listings");
}


//exporting all the functions
export default {
    allListings,
    filterByCategory,
    createListing,
    submitListing,
    searchListings,
    showListing,
    editListing,
    updateListing,
    deleteListing
};