import express from "express";
import { accountsController } from "./controllers/accounts-controller.js";
import { dashboardController } from "./controllers/dashboard-controller.js";
import { aboutController } from "./controllers/about-controller.js";

export const router = express.Router();

// Home + About
router.get("/", (req, res) => res.redirect("/login"));
router.get("/about", aboutController.index);

// Accounts
router.get("/signup", accountsController.signup);
router.get("/login", accountsController.login);
router.get("/logout", accountsController.logout);
router.post("/register", accountsController.register);
router.post("/authenticate", accountsController.authenticate);

// Profile
router.get("/profile", accountsController.showProfile);
router.post("/profile/update", accountsController.updateProfile);
router.post("/profile/delete", accountsController.deleteProfile);

// Dashboard
router.get("/dashboard", dashboardController.index);
// API for Raspberry Pi
router.post("/api/activity", dashboardController.updateActivity);
router.post("/api/photo", dashboardController.receivePhoto);
