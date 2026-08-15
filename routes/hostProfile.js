import express from "express";
import wrapAsync from "../utils/wrapAsync.js";
import hostProfileController from "../controllers/hostProfile.js";

const router = express.Router();

// GET /hosts/:hostId -> View public host profile
router.get("/:hostId", wrapAsync(hostProfileController.showPublicHostProfile));

export default router;
