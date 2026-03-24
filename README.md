# PDF Enhancer

A desktop application for enhancing PDF documents with positioned audio. Upload a PDF, import MP3 audio files, place speaker icons anywhere on any page via drag-and-drop, and export a PDF with embedded audio that plays in Adobe Acrobat.

## Features

- **PDF Viewing** — Render and scroll through PDF documents
- **Audio Import** — Import MP3 audio files into your project
- **Drag & Drop Placement** — Place audio icons anywhere on any page, drag to reposition, move between pages
- **In-App Playback** — Click an icon to play/pause the audio within the app
- **PDF Export** — Export a PDF with embedded audio (Screen annotations + Rendition actions) compatible with Adobe Acrobat
- **Project Management** — Projects are auto-saved; reopen previous projects from the home screen
- **Offline** — Works entirely offline after installation

## Tech Stack

- **Tauri v2** — Rust backend + system webview
- **React + TypeScript + Vite** — Frontend
- **Tailwind CSS** — Styling
- **react-pdf / pdf.js** — PDF rendering
- **lopdf** — Rust library for PDF manipulation and audio embedding

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [Rust](https://rustup.rs/) (stable)
- System dependencies for Tauri:
  - **Fedora/RHEL:** `sudo dnf install gtk3-devel webkit2gtk4.1-devel libsoup3-devel`
  - **Ubuntu/Debian:** `sudo apt install libgtk-3-dev libwebkit2gtk-4.1-dev libsoup-3.0-dev`
  - **macOS:** Xcode Command Line Tools
  - **Windows:** [WebView2](https://developer.microsoft.com/en-us/microsoft-edge/webview2/)

## Getting Started

```bash
# Install dependencies
npm install

# Run in development mode
npm run tauri dev

# Build for production
npm run tauri build
```

## Usage

1. Click **Open PDF** to select a PDF file (creates a new project)
2. Click **Import Audio** to add MP3 files
3. **Drag** an audio file from the sidebar onto any page to place it
4. **Click** an icon to play/pause audio in the app
5. **Drag** an icon to reposition it (works across pages)
6. **Right-click** an icon to remove it
7. Click **Export PDF** to save a PDF with embedded audio

## Exported PDF Compatibility

The exported PDF uses Screen annotations with Rendition actions (PDF 1.7):

| Viewer | Icon Visible | Audio Playback |
|--------|-------------|----------------|
| Adobe Acrobat Reader/Pro | Yes | Yes |
| Chrome / Edge / Firefox | Yes | No |
| Evince / Okular | Yes | No |

> **Adobe Acrobat setup:** If audio doesn't play, go to **Edit > Preferences > Multimedia Trust (Legacy)** and enable **"Allow multimedia operations"**.

## License

MIT
