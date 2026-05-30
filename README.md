# DevSpot

A mobile app for developers who are tired of losing their useful code snippets. Save them, search them, tag them, and get AI explanations — all from your phone, even without internet.

Built with React Native and Expo.

---

<p align="center">
  <img width="100" alt="DevSpot screen" src="https://github.com/user-attachments/assets/80644877-7327-4cc5-a67e-7426ebdbb7f6" />
  <img width="100" alt="DevSpot screen" src="https://github.com/user-attachments/assets/d1baebfd-7a98-413a-9f81-91ef76dbd81f" />
  <img width="100" alt="DevSpot screen" src="https://github.com/user-attachments/assets/d70bb126-03ef-4858-9e35-1b8a68fa1b54" />
  <img width="100" alt="DevSpot screen" src="https://github.com/user-attachments/assets/921fb9e1-686e-4137-81d5-c7e9c3e813e8" />
  <img width="100" alt="DevSpot screen" src="https://github.com/user-attachments/assets/59c21a47-aba8-4067-9af5-09d75fcf1753" />
  <img width="100" alt="DevSpot screen" src="https://github.com/user-attachments/assets/8217755d-3a6e-4b81-a9fd-013450113bcf" />
</p>

---

## What it does

You write code all day and occasionally hit on something worth keeping — a clever hook, a middleware pattern, a SQL schema you always forget. DevSpot is where those go. It's a personal snippet library that lives on your device.

* **Save snippets** with a title, language, and tags
* **Search** across titles, code, tags, and language
* **Mark favorites** so your most-used snippets are always one tap away
* **Get AI explanations** — paste in a snippet and get a plain-English breakdown of what it does and how to improve it
* **Export** snippets as `.txt`, `.js`, or `.json` files
* **Share** snippets with other apps via the system share sheet
* **Attach screenshots** from your gallery to any snippet
* **Works offline** — everything except AI explanations works without internet

---

## Supported languages

JavaScript, TypeScript, Python, Rust, Go, Swift, SQL, HTML, CSS, Bash

The code viewer does basic syntax highlighting (keywords, strings, comments, numbers, function names) so it's readable at a glance.

---

## AI explanations

DevSpot uses the Groq API (Llama 3.3 70B) to explain your code. You need to bring your own API key:

1. Go to **Settings** in the app
2. Paste your Groq API key
3. Open any snippet and tap **Explain with AI**

The explanation covers what the code does, a step-by-step walkthrough, and improvement suggestions. Once generated, it's saved locally so you can read it offline later.

---

<p align="center">
  <strong>Demo Video</strong>
</p>


  https://github.com/user-attachments/assets/6262a205-50b5-4610-8c74-c36f13ed2e60


---


## File storage

Exported snippets and attachments are stored in the app's document directory under `devsnippets/`. The folder structure looks like this:

```txt
devsnippets/
  attachments/
    <snippet-id>/     ← screenshots attached to a specific snippet
    archive/
    copied/
    imports/
    resources/
  snippets/           ← exported snippet files
```

---

## Running it locally

You need Node.js and the Expo CLI.

```bash
npm install
npx expo start
```

Then scan the QR code with the Expo Go app, or press `a` for Android / `i` for iOS simulator.

---

## Tech stack

* **Expo** (SDK 56) + **Expo Router** for navigation
* **expo-sqlite** for local snippet storage
* **expo-secure-store** for the API key
* **AsyncStorage** for app preferences
* **expo-file-system** for file management
* **expo-sharing** + **expo-clipboard** for sharing and copying
* **Groq API** for AI explanations
* TypeScript throughout

---

## Project structure

```txt
app/
  (tabs)/         ← main tab screens (home, search, library, etc.)
  snippet/[id]    ← snippet detail view
  create.tsx      ← create / edit form
  favorites.tsx   ← favorites list
  settings.tsx    ← API key config
database/
  db.ts           ← all SQLite operations
services/
  ai.ts           ← Groq API integration
  export.ts       ← file export helpers
types/
  index.ts        ← Snippet type definitions
constants/
  theme.ts        ← colors
```

