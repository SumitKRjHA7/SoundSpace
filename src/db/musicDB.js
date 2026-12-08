import Dexie from "dexie";

export const db = new Dexie("SoundSpaceDB");

db.version(1).stores({
  tracks: "id, title, artist, genre, source, dateAdded",
});
