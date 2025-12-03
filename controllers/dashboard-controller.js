import { accountsController } from "./accounts-controller.js";
import { deviceStore } from "../models/device-store.js";
import { activityStore } from "../models/activity-store.js";
import { photoStore } from "../models/photo-store.js";   // NEW
import axios from "axios";

export const dashboardController = {

  // --------------------------
  // DASHBOARD VIEW
  // --------------------------
  async index(request, response) {
    const user = await accountsController.getLoggedInUser(request);
    if (!user) return response.redirect("/login");

    console.log("Loading DogWatch dashboard for:", user.email);

    const device = await deviceStore.getDeviceByUserId(user._id);
    const latestActivity = await activityStore.getLatestActivity(user._id);
    const latestPhoto = await photoStore.getLatestPhoto(user._id);

    const viewData = {
      title: "DogWatch Dashboard",
      user,
      movementState: latestActivity?.movement || "No data",
      behaviour: latestActivity?.behaviour || "No data",
      latestPhotoUrl: latestPhoto?.url || null,        // NEW
    };

    response.render("dashboard-view", viewData);
  },

  // --------------------------
  // PI → CLOUD: Add activity
  // --------------------------
  async updateActivity(request, response) {
    try {
      const { userId, movement, behaviour } = request.body;

      await activityStore.addActivity(userId, {
        movement,
        behaviour,
        timestamp: new Date().toISOString(),
      });

      console.log("Activity updated:", movement, behaviour);
      response.status(200).json({ status: "ok" });

    } catch (error) {
      console.error("Error updating activity:", error);
      response.status(500).json({ error: "failed" });
    }
  },

  // --------------------------
  // PI → CLOUD: Add photo
  // --------------------------
  async receivePhoto(request, response) {
    try {
      const { userId, url } = request.body;

      if (!userId || !url) {
        return response.status(400).json({ error: "Missing userId or url" });
      }

      await photoStore.savePhoto(userId, url);

      console.log("New photo saved:", url);
      response.status(200).json({ status: "ok" });

    } catch (error) {
      console.error("Error saving photo:", error);
      response.status(500).json({ error: "failed" });
    }
  },
};
