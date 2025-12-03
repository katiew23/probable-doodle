import { accountsController } from "./accounts-controller.js";
import { activityStore } from "../models/activity-store.js";
import { photoStore } from "../models/photo-store.js";
import axios from "axios";

export const dogController = {

  // --------------------------
  // MAIN DOG PAGE
  // --------------------------
  async index(request, response) {
    const user = await accountsController.getLoggedInUser(request);
    if (!user) return response.redirect("/login");

    const activities = await activityStore.getActivitiesByUserId(user._id);

    const latestActivity = activities.length
      ? activities[activities.length - 1]
      : null;

    const latestPhoto = await photoStore.getLatestPhoto(user._id);

    response.render("dog-view", {
      title: "Your Dog",
      user,
      activities,
      latestActivity,
      latestPhotoUrl: latestPhoto?.url || null
    });
  },

  // --------------------------
  // ADD A NEW ACTIVITY READING
  // (called by Raspberry Pi)
  // --------------------------
  async addActivity(request, response) {
    try {
      const { userId, movement, behaviour } = request.body;

      if (!userId) return response.status(400).send("Missing userId");

      await activityStore.addActivity(userId, {
        movement,
        behaviour,
        timestamp: new Date().toISOString()
      });

      console.log("Activity added:", { userId, movement, behaviour });
      response.json({ status: "ok" });

    } catch (err) {
      console.error("Error adding activity:", err);
      response.status(500).json({ error: "Failed to save activity" });
    }
  },

  // --------------------------
  // DELETE ACTIVITY ENTRY
  // --------------------------
  async deleteActivity(request, response) {
    const id = request.params.activityid;
    await activityStore.deleteActivity(id);
    response.redirect("/trends");
  },

  // --------------------------
  // TRENDS PAGE
  // --------------------------
  async trends(request, response) {
    const user = await accountsController.getLoggedInUser(request);
    if (!user) return response.redirect("/login");

    const activities = await activityStore.getActivitiesByUserId(user._id);

    const timestamps = activities.map(a => a.timestamp);
    const movementHistory = activities.map(a => a.movement);
    const behaviourHistory = activities.map(a => a.behaviour);

    const recentPhotos = (await photoStore.getPhotos(user._id))
      .slice(-12)
      .map(p => p.url);

    response.render("trends-view", {
      title: "Activity Trends",
      timestamps: JSON.stringify(timestamps),
      movementHistory: JSON.stringify(movementHistory),
      behaviourHistory: JSON.stringify(behaviourHistory),
      recentPhotos
    });
  },

  // --------------------------
  // TAKE PHOTO (trigger Pi camera)
  // --------------------------
  async takePhoto(request, response) {
    const user = await accountsController.getLoggedInUser(request);
    if (!user) return response.redirect("/login");

    try {
      console.log("Requesting photo from Raspberry Pi…");

      // Replace with your Pi backend endpoint
      const result = await axios.get("http://YOUR_PI_IP:5000/take-photo");

      const photoUrl = result.data.photoUrl;
      await photoStore.savePhoto(user._id, photoUrl);

      response.redirect("/dashboard");

    } catch (err) {
      console.error("Error taking photo:", err);
      response.redirect("/dashboard");
    }
  }
};

