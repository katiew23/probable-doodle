import { v4 } from "uuid";
import { initStore } from "../utils/store-utils.js";

const db = initStore("activities");

export const activityStore = {

  async getAllActivities() {
    await db.read();
    return db.data.activities;
  },

  async addActivity(userId, activity) {
    await db.read();
    activity._id = v4();
    activity.userId = userId;
    db.data.activities.push(activity);
    await db.write();
    return activity;
  },

  async getActivitiesByUserId(userId) {
    await db.read();
    return db.data.activities.filter((a) => a.userId === userId);
  },

  async getLatestActivity(userId) {
    await db.read();
    const activities = db.data.activities
      .filter((a) => a.userId === userId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    return activities[0] || null;
  },

  async getActivityById(activityId) {
    await db.read();
    return db.data.activities.find((a) => a._id === activityId);
  },

  async updateActivity(activityId, updatedActivity) {
    await db.read();
    const activity = db.data.activities.find((a) => a._id === activityId);
    if (activity) {
      activity.movement = updatedActivity.movement;
      activity.behaviour = updatedActivity.behaviour;
      activity.timestamp = updatedActivity.timestamp;
      await db.write();
    }
  },

  async deleteActivity(activityId) {
    await db.read();
    db.data.activities = db.data.activities.filter(a => a._id !== activityId);
    await db.write();
  },

  async deleteAllActivities() {
    db.data.activities = [];
    await db.write();
  }
};
