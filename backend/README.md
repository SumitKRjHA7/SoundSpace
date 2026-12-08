# SoundSpace Backend

## Setup

1. Create a MongoDB Atlas cluster and database user.
2. In Atlas Network Access, allow your current IP address for development.
3. Copy `.env.example` to `.env` and replace the `MONGODB_URI` placeholders with your Atlas connection string.
4. Install dependencies with `npm install`.
5. Start the API with `npm run dev`.
6. Open `http://localhost:5000/api/health`. A successful response reports `database: "connected"`.

Never commit `.env` or expose the MongoDB connection string in frontend code.
