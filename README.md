# SoundSpace

**Your music. Your collection. Your space.**

SoundSpace is a personal cloud-based music management and streaming application built with the MERN stack and Cloudinary. It brings uploaded audio, personal playlists, favorites and supported external music integrations into a single interface.

Unlike recommendation-driven music platforms, SoundSpace starts with an empty personal library. Users choose what to upload or import.

> Status: Active development. Uploaded audio playback and cloud library management are implemented. External playback and account synchronization are being developed separately.

## Features

- Account registration and login using JWT authentication
- Personal music library backed by MongoDB Atlas
- Audio uploads and cloud storage using Cloudinary
- Audio playback, pause, seek, volume, shuffle and repeat
- Favorites and personal playlists
- Search and music source filters
- Artist-based library browsing
- Spotify track-link import and metadata storage
- Integration status dashboard
- Obsidian & Gold interface
- Account-based library persistence across sessions

Spotify imports store track information and source links, not downloaded Spotify audio. External playback remains subject to provider restrictions, subscriptions and advertising policies.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, JavaScript, CSS |
| UI | Framer Motion, Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt |
| Media storage | Cloudinary, Multer |
| HTTP client | Axios |
| Version control | Git, GitHub |

## Architecture

```mermaid
flowchart TD
    A[React frontend] -->|REST API and JWT| B[Express backend]
    B --> C[(MongoDB Atlas)]
    B -->|Audio uploads| D[Cloudinary]
    D -->|Audio playback| A
    B -->|Track metadata| E[Spotify]
```

MongoDB stores account-owned track metadata, favorites, playlists and integration records. Cloudinary stores uploaded audio. The frontend retrieves the library through authenticated API requests.

## Project structure

```text
SoundSpace/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── server.js
│   ├── package.json
│   └── .env                 # Local only
├── src/
│   ├── components/
│   ├── context/
│   ├── services/
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── .env                     # Local only
├── .gitignore
├── package.json
└── README.md
```

## Getting started

### Prerequisites

- Node.js and npm (use a version compatible with the project dependencies)
- Git
- MongoDB Atlas account and database connection string
- Cloudinary account

### 1. Clone the repository

```bash
git clone https://github.com/SumitKRJHA7/SoundSpace.git
cd SoundSpace
```

Access to the repository is required while it is private.

### 2. Install dependencies

From the project root:

```bash
npm ci
cd backend
npm ci
cd ..
```

If a package lockfile is unavailable in either directory, use `npm install` in that directory instead.

### 3. Configure environment variables

Create `.env` in the project root:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Create `backend/.env` using the variable names required by the backend configuration. The following is an illustrative template; check `backend/.env.example` and the configuration files for exact names and any additional provider settings.

```dotenv
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Never commit actual credentials. Variables prefixed with `VITE_` are exposed to the frontend and must not contain secrets.

### 4. Start the backend

In terminal 1, from the project root:

```bash
cd backend
npm run dev
```

API: http://localhost:5000

### 5. Start the frontend

In terminal 2, from the project root:

```bash
npm run dev
```

Application: http://localhost:5173

To verify the frontend production build:

```bash
npm run build
```

## API reference

Base URL: `http://localhost:5000/api`

Protected endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/auth/register` | Register an account |
| POST | `/auth/login` | Authenticate |
| GET | `/tracks` | Retrieve personal library |
| POST | `/tracks/upload` | Upload audio (multipart field `audio`) |
| POST | `/tracks/spotify` | Import Spotify track metadata |
| GET | `/tracks/favorites` | Retrieve favorites |
| PATCH | `/tracks/:id/favorite` | Toggle favorite |
| DELETE | `/tracks/:id` | Delete a library track |
| GET | `/playlists` | Retrieve playlists |
| POST | `/playlists` | Create a playlist |
| POST | `/playlists/:id/tracks` | Add a track to a playlist |
| DELETE | `/playlists/:id/tracks/:trackId` | Remove a playlist track |
| DELETE | `/playlists/:id` | Delete a playlist |
| GET | `/integrations` | Retrieve integration status |

## Development roadmap

- [x] MongoDB backend and authentication
- [x] Cloudinary audio upload and playback
- [x] Favorites and playlist management
- [x] Obsidian & Gold interface
- [x] Frontend and backend library integration
- [x] Integration status API and dashboard
- [x] Spotify URL validation and metadata persistence
- [ ] Frontend Spotify import verification
- [ ] Spotify official embedded playback
- [ ] Spotify playback integration testing
- [ ] Spotify account connection and synchronization, subject to API eligibility
- [ ] YouTube integration using supported official playback mechanisms
- [ ] Evaluate additional providers, including JioSaavn, subject to authorized integration availability
- [ ] Production security review and deployment
- [ ] Cross-device testing on deployed application

## Security and responsible use

- Keep environment files and provider credentials outside version control.
- Upload only audio that you own or are authorized to store and stream.
- External music integrations must respect provider terms and playback restrictions.
- SoundSpace does not bypass provider advertisements, DRM or subscription requirements.
- Production security hardening and deployment are pending.

## Author

**Sumit Kumar Jha**

[GitHub](https://github.com/SumitKRJHA7) · [LinkedIn](https://linkedin.com/in/sumit-kumar-jha-596101204)

---

SoundSpace is an independent personal project and is not affiliated with Spotify, YouTube, JioSaavn or their respective owners.
