import { v4 } from "uuid";
import { initStore } from "../utils/store-utils.js";

const db = initStore("photos");

export const photoStore = {

  async getAllPhotos() {
    await db.read();
    return db.data.photos;
  },

  async savePhoto(userId, url) {
    await db.read();
    const photo = {
      _id: v4(),
      userId,
      url,
      timestamp: new Date().toISOString()
    };
    db.data.photos.push(photo);
    await db.write();
    return photo;
  },

  async getPhotosByUserId(userId) {
    await db.read();
    return db.data.photos.filter((p) => p.userId === userId);
  },

  async getLatestPhoto(userId) {
    await db.read();
    const forUser = db.data.photos
      .filter((p) => p.userId === userId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    return forUser[0] || null;
  },

  async deletePhoto(id) {
    await db.read();
    db.data.photos = db.data.photos.filter((p) => p._id !== id);
    await db.write();
  },

  async deleteAll() {
    db.data.photos = [];
    await db.write();
  }
};
