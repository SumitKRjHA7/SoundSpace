import { db } from "../db/musicDB";

export async function saveMusic(file) {
  const track = {
    id: crypto.randomUUID(),
    title: file.name.replace(/\.[^/.]+$/, ""),
    artist: "Unknown Artist",
    genre: "Other",
    album: "Local Music",
    source: "Local",
    duration: "—",
    cover: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=700",
    audioBlob: file,
    dateAdded: new Date(),
  };

  await db.tracks.put(track);
  return track;
}
