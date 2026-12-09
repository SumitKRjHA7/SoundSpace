import React, { useEffect, useMemo, useRef, useState } from "react";
import Integrations from "./components/Integrations.jsx";
import { motion, AnimatePresence } from "framer-motion";
import AddMusicModal from "./components/AddMusicModal.jsx";
import SpotifyPlayer from "./components/SpotifyPlayer.jsx";
import YouTubeSearch from "./components/YouTubeSearch.jsx";
import YouTubePlayer from "./components/YouTubePlayer.jsx";
import FloatingPlayer from "./components/FloatingPlayer.jsx";
import {
  ArrowUpRight,
  AudioLines,
  Bell,
  ChevronDown,
  Disc3,
  Heart,
  Library,
  ListMusic,
  Music2,
  Pause,
  Play,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  Upload,
  Volume2,
  X,
  Headphones,
  MoreHorizontal,
  Trash2,
  ExternalLink,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  Plug,
} from "lucide-react";
import { useAuth } from "./context/AuthContext.jsx";
import {
  getMyTracks,
  uploadTrack,
  toggleFavorite,
  deleteTrack,
} from "./services/trackService.js";
import {
  getMyPlaylists,
  createPlaylist,
  addTrackToPlaylist,
  removeTrackFromPlaylist,
  deletePlaylist,
} from "./services/playlistService.js";

const normalizeTrack = (t) => ({
  ...t,
  id: t._id,
  cover: t.coverUrl,
  url: t.externalUrl,
  source:
    { upload: "Local", spotify: "Spotify", youtube: "YouTube" }[t.source] ||
    t.source,
});
const normalizePlaylist = (p) => ({
  ...p,
  id: p._id,
  tracks: (p.tracks || [])
    .filter(Boolean)
    .map((t) => (typeof t === "string" ? t : t._id)),
});
const errorMessage = (e) =>
  e.response?.data?.message || e.message || "Request failed";

const defaultCover =
  "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=700";

function App() {
  const { user, logout } = useAuth();
  const [tracks, setTracks] = useState([]);
  const [likes, setLikes] = useState([]);
  const [playlists, setPlaylists] = useState([]);

  const [active, setActive] = useState("Library");
  const [current, setCurrent] = useState(null);
  const [spotifyTrack, setSpotifyTrack] = useState(null);
  const [youtubeTrack, setYoutubeTrack] = useState(null);
  const youtubeControllerRef = useRef(null);
  const [youtubeReady, setYoutubeReady] = useState(false);
  const sessionRef = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState("off");
  const [query, setQuery] = useState("");
  const [source, setSource] = useState("All sources");
  const [showAdd, setShowAdd] = useState(false);
  const [showYouTubeSearch, setShowYouTubeSearch] = useState(false);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [toast, setToast] = useState("");
  const [form, setForm] = useState({
    title: "",
    artist: "",
    genre: "Other",
    source: "YouTube",
    url: "",
  });
  const [playlistName, setPlaylistName] = useState("");

  const audioRef = useRef(null);
  const spotifyControllerRef = useRef(null);
  const selectedRef = useRef(null);
  const [spotifyReady, setSpotifyReady] = useState(false);
  const [playSession, setPlaySession] = useState(0);
  const [busy, setBusy] = useState(false);
  const [loadingLibrary, setLoadingLibrary] = useState(true);
  const [playlistTrack, setPlaylistTrack] = useState(null);
  const [description, setDescription] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const refresh = async () => {
    const [ts, ps] = await Promise.all([getMyTracks(), getMyPlaylists()]);
    setTracks(ts.map(normalizeTrack));
    setLikes(ts.filter((t) => t.isFavorite).map((t) => t._id));
    setPlaylists(ps.map(normalizePlaylist));
  };
  useEffect(() => {
    let alive = true;
    Promise.all([getMyTracks(), getMyPlaylists()])
      .then(([ts, ps]) => {
        if (!alive) return;
        setTracks(ts.map(normalizeTrack));
        setLikes(ts.filter((t) => t.isFavorite).map((t) => t._id));
        setPlaylists(ps.map(normalizePlaylist));
      })
      .catch((e) => {
        if (alive) {
          if (e.response?.status === 401) logout();
          else setToast(errorMessage(e));
        }
      })
      .finally(() => {
        if (alive) setLoadingLibrary(false);
      });
    return () => {
      alive = false;
    };
  }, []);
  const mutate = async (action, message) => {
    if (busy) return false;
    setBusy(true);
    try {
      await action();
      await refresh();
      notify(message);
      return true;
    } catch (e) {
      if (e.response?.status === 401) logout();
      else notify(errorMessage(e));
      return false;
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);


  const notify = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2500);
  };

  const visible = useMemo(() => {
    let result = tracks;

    if (active === "Liked") {
      result = result.filter((track) => likes.includes(track.id));
    } else if (active.startsWith("Playlist:")) {
      const playlist = playlists.find(
        (item) => item.id === active.split(":")[1],
      );
      result = result.filter((track) => playlist?.tracks?.includes(track.id));
    } else if (active === "Artists") {
      // Artist view uses the same user-owned collection, grouped visually below.
      result = tracks;
    }

    if (source !== "All sources") {
      result = result.filter((track) => track.source === source);
    }

    if (query.trim()) {
      const search = query.toLowerCase();
      result = result.filter((track) =>
        `${track.title} ${track.artist} ${track.genre} ${track.album}`
          .toLowerCase()
          .includes(search),
      );
    }

    return result;
  }, [tracks, active, likes, playlists, source, query]);

  const artists = [...new Set(tracks.map((track) => track.artist))];

  const playTrack = async (track) => {
    if (!track) return;
    sessionRef.current += 1;
    setPlaySession(sessionRef.current);
    selectedRef.current = track;
    audioRef.current?.pause();
    spotifyControllerRef.current?.pause();
    spotifyControllerRef.current = null;
    setSpotifyReady(false);
    youtubeControllerRef.current?.pause();
    youtubeControllerRef.current = null;
    setYoutubeReady(false);
    setYoutubeTrack(null);
    setCurrent(track);
    setCurrentTime(0);
    setDuration(0);
    setPlaying(false);
    if (track.source === "Spotify") {
      setSpotifyTrack(track);
      return;
    }
    setSpotifyTrack(null);
    if (track.source === "YouTube") {
      setYoutubeTrack(track);
      return;
    }
    if (track.source === "Local" && track.audioUrl && audioRef.current) {
      try {
        audioRef.current.src = track.audioUrl;
        audioRef.current.volume = volume;
        await audioRef.current.play();
      } catch (error) {
        if (selectedRef.current === track) {
          notify("Could not play this audio file");
          setPlaying(false);
        }
      }
      return;
    }
    notify("External playback integration is pending");
  };

  const closeSpotifyPlayer = () => {
    spotifyControllerRef.current?.pause();
    spotifyControllerRef.current = null;
    setSpotifyReady(false);
    setSpotifyTrack(null);
    if (selectedRef.current?.source === "Spotify") {
      selectedRef.current = null;
      setCurrent(null);
      setPlaying(false);
      setCurrentTime(0);
      setDuration(0);
    }
  };

  const closeYouTubePlayer = () => {
    youtubeControllerRef.current?.pause();
    youtubeControllerRef.current = null;
    setYoutubeReady(false);
    setYoutubeTrack(null);
    if (selectedRef.current?.source === "YouTube") {
      selectedRef.current = null;
      setCurrent(null);
      setPlaying(false);
      setCurrentTime(0);
      setDuration(0);
    }
  };

  const togglePlayback = async () => {
    if (!current) return;
    try {
      if (current.source === "Spotify") {
        if (spotifyReady) spotifyControllerRef.current?.togglePlay();
        return;
      }
      if (current.source === "YouTube") {
        const controller = youtubeControllerRef.current;
        if (youtubeReady && controller) {
          if (playing) controller.pause();
          else controller.play();
        }
        return;
      }
      if (current.source !== "Local" || !audioRef.current) return;
      if (audioRef.current.paused) await audioRef.current.play();
      else audioRef.current.pause();
    } catch (error) {
      console.error("Playback toggle failed:", error);
      notify("Unable to control playback");
    }
  };

  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
  };

  const allTracks = tracks;
  const playAdjacent = (direction) => {
    const tracks = active.startsWith("Playlist:") ? visible : allTracks;
    if (!tracks.length) return;

    const currentIndex = tracks.findIndex((track) => track.id === current?.id);
    let nextIndex;

    if (shuffle && tracks.length > 1 && direction > 0) {
      const choices = tracks
        .map((track, index) => index)
        .filter((index) => index !== currentIndex);
      nextIndex = choices[Math.floor(Math.random() * choices.length)];
    } else {
      nextIndex = currentIndex < 0 ? 0 : currentIndex + direction;
      if (nextIndex >= tracks.length) {
        if (repeat === "all") nextIndex = 0;
        else {
          setPlaying(false);
          return;
        }
      }
      if (nextIndex < 0) nextIndex = repeat === "all" ? tracks.length - 1 : 0;
    }

    playTrack(tracks[nextIndex]);
  };

  const handleTrackEnded = () => {
    if (repeat === "one" && selectedRef.current?.source === "YouTube") {
      youtubeControllerRef.current?.seek(0);
      youtubeControllerRef.current?.play();
      return;
    }
    if (repeat === "one" && selectedRef.current?.source === "Local" && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current
        .play()
        .catch((error) => console.error("Could not replay track:", error));
      return;
    }
    playAdjacent(1);
  };

  const seekTo = (value) => {
    const nextTime = Number(value);
    if (!Number.isFinite(nextTime)) return;
    if (current?.source === "Spotify") {
      if (spotifyReady) spotifyControllerRef.current?.seek(nextTime);
      return;
    }
    if (current?.source === "YouTube") {
      if (youtubeReady) {
        youtubeControllerRef.current?.seek(nextTime);
        setCurrentTime(nextTime);
      }
      return;
    }
    setCurrentTime(nextTime);
    if (audioRef.current && current?.source === "Local") {
      audioRef.current.currentTime = nextTime;
    }
  };

  const cycleRepeat = () => {
    setRepeat((mode) =>
      mode === "off" ? "all" : mode === "all" ? "one" : "off",
    );
  };

  const toggleLike = (id) =>
    mutate(() => toggleFavorite(id), "Favorites updated");
  const handleLocalUpload = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length || busy) return;
    setBusy(true);
    let count = 0;
    try {
      for (const file of files) {
        await uploadTrack(file);
        count++;
      }
      notify(`${count} audio files uploaded`);
    } catch (e) {
      notify(`${count} uploaded. ${errorMessage(e)}`);
    } finally {
      try {
        await refresh();
      } catch (e) {
        notify(errorMessage(e));
      }
      setBusy(false);
    }
  };

const handleSpotifyImported = async (track) => {
  // Immediately add the saved track to the library
  setTracks((previous) => [
    normalizeTrack(track),
    ...previous.filter((item) => item.id !== track._id),
  ]);

  setActive("Library");
  setSource("All sources");
  setQuery("");

  notify("Spotify song imported successfully");

  // Refresh library from MongoDB
  try {
    await refresh();
  } catch (error) {
    console.error("Library refresh failed:", error);
  }
};


  const addPlaylist = async (event) => {
    event.preventDefault();
    if (!playlistName.trim()) return;
    if (
      await mutate(
        () => createPlaylist(playlistName.trim(), description, coverUrl),
        "Playlist created",
      )
    ) {
      setPlaylistName("");
      setDescription("");
      setCoverUrl("");
      setShowPlaylist(false);
    }
  };
  const addToPlaylist = async (playlistId, trackId) => {
    if (
      await mutate(
        () => addTrackToPlaylist(playlistId, trackId),
        "Added to playlist",
      )
    )
      setPlaylistTrack(null);
  };
  const removeTrack = async (id) => {
    if (!window.confirm("Delete this track from your library?")) return;
    if (await mutate(() => deleteTrack(id), "Track removed")) {
      if (selectedRef.current?.id === id) {
        if (selectedRef.current.source === "Spotify") closeSpotifyPlayer();
        if (selectedRef.current?.source === "YouTube") closeYouTubePlayer();
        selectedRef.current = null;
        audioRef.current?.pause();
        setCurrent(null);
        setPlaying(false);
        setCurrentTime(0);
        setDuration(0);
      }
    }
  };

  const navItems = [
    { label: "Library", icon: Library },
    { label: "Artists", icon: AudioLines },
    { label: "Liked", icon: Heart },
    { label: "Playlists", icon: ListMusic },
    { label: "Integrations", icon: Plug },
  ];

  return (
    <div className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="grain" />

      <audio
        ref={audioRef}
        onLoadedMetadata={(event) => {
          if (selectedRef.current?.source === "Local") setDuration(event.currentTarget.duration || 0);
        }}
        onTimeUpdate={(event) => {
          if (selectedRef.current?.source === "Local") setCurrentTime(event.currentTarget.currentTime || 0);
        }}
        onEnded={() => { if (selectedRef.current?.source === "Local") handleTrackEnded(); }}
        onPause={() => { if (selectedRef.current?.source === "Local") setPlaying(false); }}
        onPlay={() => { if (selectedRef.current?.source === "Local") setPlaying(true); }}
      />

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <AudioLines size={21} />
          </div>
          <span>
            sound<span className="brand-light">space</span>
            <i>.</i>
          </span>
        </div>

        <div className="side-label">MENU</div>
        <nav>
          {navItems.map((item) => (
            <button
              key={item.label}
              className={`nav-item ${active === item.label ? "selected" : ""}`}
              onClick={() => setActive(item.label)}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
              {item.label === "Liked" && <small>{likes.length}</small>}
            </button>
          ))}
        </nav>

        <div className="side-divider" />

        <div className="side-heading">
          <span>YOUR COLLECTION</span>
          <button title="Create playlist" onClick={() => setShowPlaylist(true)}>
            <Plus size={16} />
          </button>
        </div>

        <button
          className={`nav-item ${active === "Library" ? "selected" : ""}`}
          onClick={() => setActive("Library")}
        >
          <Library size={18} />
          <span>All tracks</span>
          <small>{tracks.length}</small>
        </button>

        {playlists.map((playlist) => (
          <button
            key={playlist.id}
            className={`nav-item playlist-link ${
              active === `Playlist:${playlist.id}` ? "selected" : ""
            }`}
            onClick={() => setActive(`Playlist:${playlist.id}`)}
          >
            <ListMusic size={17} />
            <span>{playlist.name}</span>
          </button>
        ))}

        <div className="sidebar-bottom">
         
        {!loadingLibrary && tracks.length === 0 && (
          <div className="upgrade-card">
            <div className="upgrade-icon">
              <Sparkles size={17} />
            </div>

            <b>Your sound, your world.</b>

            <p>Only music you add belongs here.</p>

            <button onClick={() => setShowAdd(true)}>
              Add your music <ArrowUpRight size={14} />
            </button>
          </div>
        )}

          <div className="profile">
            <div className="avatar">
              {user?.name?.[0]?.toUpperCase() || "U"}
            </div>
            <div>
              <b>{user?.name}</b>
              <span>Personal library</span>
            </div>
            <button className="icon-button" onClick={logout} title="Log out">
              Logout
            </button>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="crumb">
            YOUR UNIVERSE <span>/</span> <b>{active.toUpperCase()}</b>
          </div>

          <div className="top-actions">
            <div className="searchbox">
              <Search size={16} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search your music..."
              />
              <kbd>⌘ K</kbd>
            </div>

            <button className="icon-button" title="Notifications">
              <Bell size={18} />
            </button>

           <button
                className="add-button"
                onClick={() => setShowYouTubeSearch(true)}
              >
                <Search size={17} /> Search Music
              </button>

              <button
                className="add-button"
                onClick={() => setShowAdd(true)}
              >
                <Plus size={17} /> Add music
              </button>
          </div>
        </header>

        <div className="content">

          {active === "Integrations" ? (
            <Integrations />
          ) : (
            <>
              <section className="page-heading">
                <div className="eyebrow">YOUR PERSONAL MUSIC SPACE</div>
                <h1>
                  {active === "Liked"
                    ? "Your liked "
                    : active === "Artists"
                      ? "Your artists "
                      : active.startsWith("Playlist:")
                        ? `${playlists.find((item) => item.id === active.split(":")[1])?.name || "Playlist"} `
                        : "Your music "}
                  <em>
                    {active === "Liked"
                      ? "tracks."
                      : active === "Artists"
                        ? "collection."
                        : active.startsWith("Playlist:")
                          ? "playlist."
                          : "library."}
                  </em>
                </h1>
                <p>
                  No recommendations or preloaded songs. Add tracks yourself or
                  bring in music from your connected services.
                </p>

                <div className="hero-stats">
                  <div>
                    <b>{tracks.length.toString().padStart(2, "0")}</b>
                    <span>TRACKS</span>
                  </div>
                  <div>
                    <b>{artists.length.toString().padStart(2, "0")}</b>
                    <span>ARTISTS</span>
                  </div>
                  <div>
                    <b>{playlists.length.toString().padStart(2, "0")}</b>
                    <span>PLAYLISTS</span>
                  </div>
                </div>
              </section>

              {active === "Artists" ? (
                <section className="artist-grid">
                  {artists.length === 0 ? (
                    <div className="empty-state">
                      <AudioLines size={30} />
                      <b>No artists yet</b>
                      <span>
                        Artists will appear when you add your own tracks.
                      </span>
                    </div>
                  ) : (
                    artists.map((artist, index) => {
                      const artistTracks = tracks.filter(
                        (track) => track.artist === artist,
                      );
                      return (
                        <motion.button
                          whileHover={{ y: -5 }}
                          className="artist-card"
                          key={artist}
                          onClick={() => {
                            setQuery(artist);
                            setActive("Library");
                          }}
                        >
                          <div
                            className="artist-image"
                            style={{
                              backgroundImage: `linear-gradient(0deg,#10101d,transparent),url(${
                                artistTracks[0]?.cover || defaultCover
                              })`,
                            }}
                          >
                            <span>{String(index + 1).padStart(2, "0")}</span>
                          </div>
                          <b>{artist}</b>
                          <small>
                            {artistTracks.length} TRACK
                            {artistTracks.length === 1 ? "" : "S"}
                          </small>
                        </motion.button>
                      );
                    })
                  )}
                </section>
              ) : null}

              {active === "Liked" && (
                <div className="page-subtitle">
                  The tracks you marked as favorites.
                </div>
              )}

              {loadingLibrary && <p>Loading your library...</p>}
              {busy && <p>Saving changes...</p>}
              {active === "Playlists" && (
                <section className="artist-grid">
                  <button
                    className="artist-card"
                    onClick={() => setShowPlaylist(true)}
                  >
                    <Plus /> Create playlist
                  </button>
                  {playlists.map((p) => (
                    <div className="artist-card" key={p.id}>
                      <button
                        className="artist-card"
                        onClick={() => {
                          setActive(`Playlist:${p.id}`);
                          setQuery("");
                          setSource("All sources");
                        }}
                      >
                        <img
                          className="artist-image"
                          style={{ width: "100%", objectFit: "cover" }}
                          src={p.coverUrl || defaultCover}
                          alt=""
                        />
                        <b>{p.name}</b>
                        <small>{p.tracks.length} tracks</small>
                        <span>{p.description}</span>
                      </button>
                      <button
                        className="icon-button"
                        disabled={busy}
                        onClick={() => {
                          if (window.confirm("Delete playlist?"))
                            mutate(
                              () => deletePlaylist(p.id),
                              "Playlist deleted",
                            );
                        }}
                      >
                        Delete playlist
                      </button>
                    </div>
                  ))}
                </section>
              )}
              {active.startsWith("Playlist:") && (
                <button
                  className="primary-button"
                  disabled={!visible.length}
                  onClick={() => playTrack(visible[0])}
                >
                  Play playlist
                </button>
              )}
              {active !== "Playlists" && (
                <section className="section-block tracks-section" id="tracks">
                  <div className="section-heading">
                    <div>
                      <div className="eyebrow">
                        {active === "Liked"
                          ? "YOUR FAVORITES"
                          : active.startsWith("Playlist:")
                            ? "YOUR PLAYLIST"
                            : "ADDED BY YOU"}
                      </div>
                      <h2>
                        {active === "Liked"
                          ? "Liked "
                          : active.startsWith("Playlist:")
                            ? "Playlist "
                            : "Music "}
                        <em>collection.</em>
                      </h2>
                    </div>

                    <button
                      className="view-all"
                      onClick={() => {
                        setActive("Library");
                        setQuery("");
                        setSource("All sources");
                      }}
                    >
                      ALL TRACKS <ArrowUpRight size={15} />
                    </button>
                  </div>

                  <div className="filter-row">
                    <div className="genre-pills">
                      <button
                        className={source === "All sources" ? "active" : ""}
                        onClick={() => setSource("All sources")}
                      >
                        All music
                      </button>
                      {["Local", "Spotify", "YouTube"].map((item) => (
                        <button
                          key={item}
                          className={source === item ? "active" : ""}
                          onClick={() => setSource(item)}
                        >
                          {item}
                        </button>
                      ))}
                    </div>

                    <div className="source-select">
                      <SlidersHorizontal size={14} />
                      <select
                        value={source}
                        onChange={(event) => setSource(event.target.value)}
                      >
                        <option>All sources</option>
                        <option>Local</option>
                        <option>Spotify</option>
                        <option>YouTube</option>
                      </select>
                      <ChevronDown size={13} />
                    </div>
                  </div>

                  <div className="track-list">
                    {visible.length === 0 ? (
                      <div className="empty-state">
                        <Disc3 size={30} />
                        <b>
                          {tracks.length === 0
                            ? "Your library is empty"
                            : "No tracks found"}
                        </b>
                        <span>
                          {tracks.length === 0
                            ? "Add a song manually, upload an audio file, or sync your Spotify library."
                            : "Try another search or source filter."}
                        </span>
                        <button onClick={() => setShowAdd(true)}>
                          Add your music <Plus size={14} />
                        </button>
                      </div>
                    ) : (
                      visible.map((track, index) => (
                        <motion.div
                          layout
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`track-row ${
                            current?.id === track.id ? "is-playing" : ""
                          }`}
                          key={track.id}
                        >
                          <button
                            className="track-cover"
                            onClick={() => playTrack(track)}
                            title="Play or open track"
                          >
                            <img src={track.cover || defaultCover} alt="" />
                            <span>
                              {current?.id === track.id && playing ? (
                                <AudioLines size={17} />
                              ) : (
                                <Play size={17} fill="currentColor" />
                              )}
                            </span>
                          </button>

                          <div className="track-main">
                            <b>{track.title}</b>
                            <span>{track.artist}</span>
                          </div>

                          <span className="track-genre">
                            {track.genre || "—"}
                          </span>
                          <span className="track-album">
                            {track.album || "—"}
                          </span>

                          <span className="track-source">
                            <i
                              className={
                                track.source === "Spotify"
                                  ? "spotify-dot"
                                  : track.source === "YouTube"
                                    ? "youtube-dot"
                                    : "local-dot"
                              }
                            />
                            {track.source}
                          </span>

                          <div className="track-actions">
                            <button
                              title="Like"
                              className={
                                likes.includes(track.id) ? "liked" : ""
                              }
                              onClick={() => toggleLike(track.id)}
                            >
                              <Heart
                                size={16}
                                fill={
                                  likes.includes(track.id)
                                    ? "currentColor"
                                    : "none"
                                }
                              />
                            </button>

                            <div className="more-wrap">
                              <button
                                title="Add to playlist"
                                disabled={busy}
                                onClick={() => setPlaylistTrack(track.id)}
                              >
                                <Plus size={16} />
                              </button>
                            </div>

                            <button
                              title="Open source"
                              onClick={() =>
                                track.url &&
                                window.open(
                                  track.url,
                                  "_blank",
                                  "noopener,noreferrer",
                                )
                              }
                            >
                              <ExternalLink size={15} />
                            </button>

                            <button
                              title="Remove track"
                              disabled={busy}
                              onClick={() =>
                                active.startsWith("Playlist:")
                                  ? mutate(
                                      () =>
                                        removeTrackFromPlaylist(
                                          active.split(":")[1],
                                          track.id,
                                        ),
                                      "Removed from playlist",
                                    )
                                  : removeTrack(track.id)
                              }
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </motion.div>
                      ))
                    )}
                  </div>
                </section>
              )}
            </>
          )}

          <footer className="footer">
            <span>SOUNDSPACE © 2026</span>
            <span>
              YOUR MUSIC, YOUR COLLECTION <AudioLines size={14} />
            </span>
          </footer>
        </div>
      </main>

{youtubeTrack && (
  <FloatingPlayer
    track={youtubeTrack}
    onClose={closeYouTubePlayer}
  >
    <YouTubePlayer
      key={playSession}
      track={youtubeTrack}
      volume={volume}

      onReady={(controller) => {
        if (
          sessionRef.current !== playSession ||
          selectedRef.current !== youtubeTrack
        ) return;

        youtubeControllerRef.current = controller;
        setYoutubeReady(Boolean(controller));

        if (controller) controller.play();
      }}

      onPlaybackUpdate={(data) => {
        if (
          sessionRef.current !== playSession ||
          selectedRef.current !== youtubeTrack
        ) return;

        setPlaying(data.playing);

        if (Number.isFinite(data.currentTime)) {
          setCurrentTime(data.currentTime);
        }

        if (Number.isFinite(data.duration)) {
          setDuration(data.duration);
        }
      }}

      onEnded={() => {
        if (
          sessionRef.current !== playSession ||
          selectedRef.current !== youtubeTrack
        ) return;

        handleTrackEnded();
      }}
    />
  </FloatingPlayer>
)}

            {spotifyTrack && (
        <SpotifyPlayer
          key={playSession}
          track={spotifyTrack}
          onClose={closeSpotifyPlayer}
          onReady={(controller) => {
            if (sessionRef.current !== playSession || selectedRef.current !== spotifyTrack) return;
            spotifyControllerRef.current = controller;
            setSpotifyReady(Boolean(controller));
          }}
          onPlaybackUpdate={(data) => {
            if (sessionRef.current !== playSession || selectedRef.current !== spotifyTrack) return;
            setPlaying(!data.isPaused);
            if (Number.isFinite(data.position)) setCurrentTime(data.position / 1000);
            if (Number.isFinite(data.duration)) setDuration(data.duration / 1000);
          }}
        />
      )}

      <div className="player-bar">
        <div className="now-playing">
          {current ? (
            <>
              <img src={current.cover || defaultCover} alt="" />
              <div>
                <b>{current.title}</b>
                <span>{current.artist}</span>
              </div>
              <button
                className={likes.includes(current.id) ? "liked" : ""}
                onClick={() => toggleLike(current.id)}
                title={likes.includes(current.id) ? "Unlike" : "Like"}
              >
                <Heart
                  size={16}
                  fill={likes.includes(current.id) ? "currentColor" : "none"}
                />
              </button>
            </>
          ) : (
            <>
              <div className="player-placeholder">
                <Music2 size={19} />
              </div>
              <div>
                <b>Nothing playing</b>
                <span>Select a track from your library</span>
              </div>
            </>
          )}
        </div>

        <div className="player-controls">
          <div className="control-buttons">
            <button
              className={shuffle ? "control-active" : ""}
              onClick={() => setShuffle((value) => !value)}
              title="Toggle shuffle"
              aria-label="Toggle shuffle"
            >
              <Shuffle size={16} />
            </button>
            <button
              onClick={() => {
                if (
                  (current?.source === "Local" || (current?.source === "YouTube" && youtubeReady)) &&
                  currentTime > 3
                ) {
                  seekTo(0);
                } else playAdjacent(-1);
              }}
              disabled={!tracks.length}
              title="Previous track"
              aria-label="Previous track"
            >
              <SkipBack size={17} />
            </button>
            <button
              className="play-control"
              disabled={!current || (current.source !== "Local" && !(current.source === "Spotify" && spotifyReady) && !(current.source === "YouTube" && youtubeReady))}
              onClick={togglePlayback}
              title={
                playing ? "Pause" : "Play"
              }
              aria-label={playing ? "Pause" : "Play"}
            >
              {playing ? (
                <Pause size={17} fill="currentColor" />
              ) : (
                <Play size={17} fill="currentColor" />
              )}
            </button>
            <button
              onClick={() => playAdjacent(1)}
              disabled={!tracks.length}
              title="Next track"
              aria-label="Next track"
            >
              <SkipForward size={17} />
            </button>
            <button
              className={repeat !== "off" ? "control-active" : ""}
              onClick={cycleRepeat}
              title={`Repeat: ${repeat}`}
              aria-label={`Repeat ${repeat}`}
            >
              {repeat === "one" ? <Repeat1 size={16} /> : <Repeat size={16} />}
            </button>
          </div>

          <div className="progress">
            <span>
              {formatTime(currentTime)}
            </span>
            <input
              className="player-range progress-range"
              type="range"
              min="0"
              max={duration || 0}
              step="0.1"
              value={Math.min(currentTime, duration || 0)}
              onChange={(event) => seekTo(event.target.value)}
              disabled={!current || !duration || (current.source !== "Local" && !(current.source === "Spotify" && spotifyReady) && !(current.source === "YouTube" && youtubeReady))}
              aria-label="Track position"
              style={{
                "--range-progress": `${duration ? (currentTime / duration) * 100 : 0}%`,
              }}
            />
            <span>
              {duration
                ? formatTime(duration)
                : formatTime(current?.duration || 0)}
            </span>
          </div>
        </div>

        <div className="player-right">
          <span className="source-label">
            {current?.source || "READY TO PLAY"}
          </span>
          <Volume2 size={17} />
          <input
            className="player-range volume-range"
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(event) => setVolume(Number(event.target.value))}
            aria-label="Volume"
            disabled={current?.source === "Spotify"}
            title={current?.source === "Spotify" ? "Use Spotify or system volume" : "Volume"}
            style={{ "--range-progress": `${volume * 100}%` }}
          />
        </div>
      </div>


       <AnimatePresence>
        {showAdd && (
         <AddMusicModal
          onClose={() => setShowAdd(false)}
          onUpload={handleLocalUpload}
          onImported={handleSpotifyImported}
                  busy={busy}
             />
              )}
      </AnimatePresence>


      <AnimatePresence>
        {showPlaylist && (
          <div
            className="modal-backdrop"
            onClick={() => setShowPlaylist(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="modal small-modal"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="modal-head">
                <div>
                  <div className="eyebrow">YOUR COLLECTION</div>
                  <h2>
                    New <em>playlist.</em>
                  </h2>
                </div>
                <button onClick={() => setShowPlaylist(false)}>
                  <X size={19} />
                </button>
              </div>

              <form onSubmit={addPlaylist}>
                <label>
                  PLAYLIST NAME
                  <input
                    autoFocus
                    required
                    value={playlistName}
                    onChange={(event) => setPlaylistName(event.target.value)}
                    placeholder="Give your playlist a name"
                  />
                </label>
                <label>
                  DESCRIPTION
                  <input
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </label>
                <label>
                  COVER IMAGE URL
                  <input
                    type="url"
                    value={coverUrl}
                    onChange={(e) => setCoverUrl(e.target.value)}
                  />
                </label>
                <button
                  disabled={busy}
                  className="primary-button submit-button"
                  type="submit"
                >
                  <Plus size={16} /> Create playlist
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {playlistTrack && (
        <div className="modal-backdrop" onClick={() => setPlaylistTrack(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h2>Add to playlist</h2>
              <button onClick={() => setPlaylistTrack(null)}>
                <X />
              </button>
            </div>
            {playlists.map((p) => (
              <button
                key={p.id}
                className="nav-item"
                disabled={busy || p.tracks.includes(playlistTrack)}
                onClick={() => addToPlaylist(p.id, playlistTrack)}
              >
                {p.name}
                {p.tracks.includes(playlistTrack) ? " (Added)" : ""}
              </button>
            ))}
            <button
              className="primary-button"
              onClick={() => {
                setPlaylistTrack(null);
                setShowPlaylist(true);
              }}
            >
              Create playlist
            </button>
          </div>
        </div>
      )}
      {showYouTubeSearch && (
        <YouTubeSearch
          onClose={() => setShowYouTubeSearch(false)}
          existingTracks={tracks}
          onImported={async () => {
            await refresh();
          }}
        />
        )}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="toast"
          >
            <Sparkles size={15} />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
