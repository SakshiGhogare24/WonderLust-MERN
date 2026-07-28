import express from "express";
import multer from "multer";
import wrapAsync from "../utils/wrapAsync.js";
import hostController from "../controllers/host.js";
import { isLoggedIn } from "../middleware.js";
import { storage } from "../cloudConfig.js";

const router = express.Router();

// Reuse the shared Cloudinary storage — no second config needed
const upload = multer({ storage });


// GET  /host         → Show registration form  (login required)
// POST /host         → Register as host         (login required)
router.route("/")
    .get(isLoggedIn, wrapAsync(hostController.showRegisterForm))
    .post(isLoggedIn, wrapAsync(hostController.registerHost));


// GET /host/dashboard → Host dashboard          (login required)
router.get("/dashboard", isLoggedIn, wrapAsync(hostController.showDashboard));


// GET /host/listings  → All host's own listings (login required)
router.get("/listings", isLoggedIn, wrapAsync(hostController.showMyListings));


// GET  /host/profile       → View host profile    (login required)
// GET  /host/profile/edit  → Show edit form        (login required)
// POST /host/profile/edit  → Save bio + city       (login required)
router.get("/profile", isLoggedIn, wrapAsync(hostController.showProfile));

router.route("/profile/edit")
    .get(isLoggedIn, wrapAsync(hostController.showEditProfile))
    // upload.single parses multipart/form-data and attaches req.file when an image is submitted
    .post(isLoggedIn, upload.single("profileImage"), wrapAsync(hostController.updateProfile));


export default router;
