import { Low } from "lowdb";
import { JSONFile } from "lowdb/node";
import * as fs from "fs";

export function initStore(dataType) {
  const file = `./models/${dataType}.json`;

  // Ensure file exists
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify({ [dataType]: [] }, null, 2));
  }

  const db = new Low(new JSONFile(file));

  // Ensure db.data is always initialised
  async function init() {
    await db.read();

    if (!db.data || !db.data[dataType]) {
      db.data = { [dataType]: [] };
      await db.write();
    }
  }

  // Patch db with an init function
  db.init = init;

  return db;
}

//You tell it the name ("reports", "stations", "users").
//It builds the filename (models/reports.json, etc.) and makes sure the file exists (creating an empty one if it doesn’t).
// //It hands you back a db object that already knows which file to read from or write to whenever you call db.read() or db.write().
