import { v4 } from "uuid";
import { initStore } from "../utils/store-utils.js";

const db = initStore("devices");

export const deviceStore = {
  async getAllDevices() {
    await db.read();
    return db.data.devices;
  },

  async addDevice(device) {
    await db.read();
    device._id = v4();
    db.data.devices.push(device);
    await db.write();
    return device;
  },

  async getDeviceByUserId(userId) {
    await db.read();
    return db.data.devices.find((d) => d.userId === userId);
  },

  async updateDevice(id, update) {
    await db.read();
    const device = db.data.devices.find((d) => d._id === id);
    if (device) {
      Object.assign(device, update);
      await db.write();
    }
    return device;
  },

  async deleteDevice(id) {
    await db.read();
    db.data.devices = db.data.devices.filter((d) => d._id !== id);
    await db.write();
  }
};
