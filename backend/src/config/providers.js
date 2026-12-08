
export const providers = {
  spotify: {
    name: "Spotify",
    enabled: false,
    color: "#1DB954",
    capabilities: {
      accountConnection: false,
      librarySync: false,
      playlistImport: false,
      audioPlayback: false,
      embeddedPlayback: true,
    },
  },

  youtube: {
    name: "YouTube Music",
    enabled: false,
    color: "#FF0033",
    capabilities: {
      accountConnection: false,
      librarySync: false,
      playlistImport: false,
      audioPlayback: false,
      embeddedPlayback: true,
    },
  },

  jiosaavn: {
    name: "JioSaavn",
    enabled: false,
    color: "#2BC5B4",
    capabilities: {
      accountConnection: false,
      librarySync: false,
      playlistImport: false,
      audioPlayback: false,
      embeddedPlayback: false,
    },
  },
};
