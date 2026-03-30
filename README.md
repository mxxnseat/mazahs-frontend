# 🎧 Shazam-like Frontend App

Real-time audio recognition web application that captures microphone input, streams audio to a backend via WebSocket, and displays matched songs.

---

## 🚀 Features

- 🎤 Capture audio from microphone using Web Audio API
- ⚡ Real-time streaming via WebSocket
- 🔎 Live song recognition
- 📡 Integration with DSP-based backend (fingerprinting engine)
- 🧠 Handles audio chunking and buffering in-browser
- 🖥️ Built with Vite + modern frontend stack

---

## 🧱 Tech Stack

- Vite
- TypeScript
- Web Audio API (AudioWorklet)
- WebSocket
- React

---

## ⚙️ Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_URL=http://localhost:9000/api
VITE_WEBSOCKET_URL=ws://localhost:9002
```

---

## 📦 Installation

```bash
git clone <your-repo-url>
cd <project-folder>
npm install
```

---

## ▶️ Running the App

```bash
npm run dev
```

App will be available at:

```
http://localhost:5173
```

---

## 🔄 How It Works

1. User clicks "Search"
2. Microphone access is requested
3. Audio is captured via `AudioWorklet`
4. Audio is split into small PCM chunks
5. Chunks are streamed to backend via WebSocket
6. Backend processes audio and returns matches
7. UI displays detected song

---

### Send Audio Chunk

- Format: Float32Array (PCM)
- Sent as binary

---

## 🧪 Debug Tips

- Check microphone permissions in browser
- Verify WebSocket connection in DevTools
- Ensure backend is running on correct ports:
  - API → `http://localhost:9000`
  - WS → `ws://localhost:9002`

---

## 🤝 Backend Dependency

This frontend requires a running [backend](https://github.com/mxxnseat/mazahs-backend) that:

- Accepts PCM audio over WebSocket
- Performs fingerprint matching
- Returns recognition results
