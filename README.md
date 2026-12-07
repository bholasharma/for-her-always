# For Her, Always ✦

A dreamy celestial React website starter made for Khushbu Sharma.

## Run it in VS Code

1. Install **Node.js (LTS)** from https://nodejs.org/
2. Extract this folder.
3. Open the `for-her-always` folder in VS Code.
4. Open **Terminal → New Terminal**.
5. Run:

```bash
npm install
npm run dev
```

6. Open the local URL printed in the terminal (usually http://localhost:5173).

## Add your sketches and photographs

Open the website and visit **The Gallery of You** or **Through My Eyes**. Use the upload tile to preview images from your computer.

For this starter, uploaded images are temporary browser previews. They are not uploaded to a server or saved permanently.

## Personalise your writing

Open `src/App.jsx` and edit:
- `reasons` for your own reasons and inside jokes.
- `letters` for your personal Open When letters.
- The sample letter in the `Words for You` section.

The nickname “My Kumbhkaran” is already included as a playful detail.

## Important privacy note

This is currently a front-end prototype, **not a private, deployed website**. Do not put sensitive photographs or private writing online yet.

Before publishing, we should add:
- Supabase Auth for Khushbu-only sign-in.
- Supabase Storage with private bucket policies for images.
- Database policies (Row Level Security) for notes and uploads.
- HTTPS deployment on Vercel.

A secret URL or a password checked only in front-end JavaScript does not provide real privacy.
