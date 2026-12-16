# Nexora

A simple dark-UI ChatGPT-style app built with the MERN stack and the Google Gemini API (free tier).
Features: email/password and Google login, saved chat history, markdown answers with copy-able code blocks.

## 1. Server

```bash
cd server
cp .env.example .env      # then fill in every value
npm install
npm run dev
```

## 2. Client

```bash
cd client
cp .env.example .env      # then fill in both values
npm install
npm run dev
```

Open http://localhost:5173

## Environment values

| Where | Variable | What to put |
|-------|----------|-------------|
| server | MONGO_URI | MongoDB Atlas connection string (include a database name such as /nexora) |
| server | JWT_SECRET | Any long random string |
| server | GEMINI_API_KEY | Free key from https://aistudio.google.com/apikey |
| server | GEMINI_MODEL | Exact model name from https://ai.google.dev/gemini-api/docs/pricing - pick one that has a Free Tier column |
| server | GOOGLE_CLIENT_ID | Google OAuth Web client ID |
| server | CLIENT_URL | http://localhost:5173 (your frontend URL) |
| client | VITE_API_URL | http://localhost:5000/api |
| client | VITE_GOOGLE_CLIENT_ID | Same Google client ID as the server |

## Google Client ID

1. console.cloud.google.com -> create a project
2. Configure the OAuth consent screen (External)
3. Credentials -> Create credentials -> OAuth client ID -> Web application
4. Authorized JavaScript origins: http://localhost:5173 (add your real domain when you deploy)
5. Copy the Client ID into both .env files (no client secret needed)

## Notes

- Never commit your .env files (already in .gitignore).
- package.json files use "latest" for dependencies; after your first npm install, commit the generated package-lock.json to pin versions.
- Free tier limits are shared by all your users (per Google project) and can change; when exceeded, users see a "quota used up" message until it resets.
- Do not enable billing on the Google project if you want to stay free.
