# OmniDiag v2.0 - Production iPhone Diagnostic System

This project is a full-stack Node.js + React application built for local Windows/macOS/Linux execution. It bridges the gap between Apple's USB multiplexing daemon (`usbmuxd` / Apple Mobile Device Support) and a modern React frontend.

## 📁 Architecture Overview

The system uses an integrated full-stack architecture for simplified deployment:
- **Frontend (`/src/components`)**: React 19, Tailwind CSS, Framer Motion.
- **Backend (`/src/server`)**: Node.js, Socket.IO, and child_process execution for system diagnostics.
- **Entry Point (`server.ts`)**: Initializes the Socket.IO server, diagnostic orchestrator, and Vite HTTP middleware.

## 💻 Windows System Requirements

To run this application locally on Windows, you must install the prerequisite Apple device drivers and tools:

1. **Node.js**: Install Node.js v18 or newer (https://nodejs.org).
2. **Apple Mobile Device Support**: Ensure iTunes is installed, which provides the necessary Apple USB drivers (AMDS).
3. **libimobiledevice (Windows)**: 
   - Download the precompiled Windows binaries for `libimobiledevice` (e.g., from Quamotion or standard libimobiledevice releases).
   - Add the folder containing `idevice_id.exe` and `ideviceinfo.exe` to your Windows System `PATH` environment variable.
4. **Git** (optional): To clone the repository if not downloaded as a ZIP.

## 🚀 Setup & Execution Instructions

### 1. Download the Project
In your AI Studio workspace, click the **Settings** menu and select **Export to ZIP**. Extract the ZIP file to a folder on your Windows machine.

### 2. Install Dependencies
Open a terminal (Command Prompt or PowerShell) inside the extracted project folder and run:
```bash
npm install
```

### 3. Run in Development Mode
To start the application with hot-reloading (both backend services and React frontend):
```bash
npm run dev
```
Open your browser to `http://localhost:3000`.

### 4. Build for Production
To compile the application into a standalone production bundle:
```bash
npm run build
```
This produces a compiled React frontend in `/dist` and a bundled server script at `dist/server.cjs`.

### 5. Run in Production Mode
Once built, you can start the production server:
```bash
npm start
```

## 🔌 Connecting an iPhone

1. Start the server (`npm run dev` or `npm start`).
2. Plug an iPhone into your Windows laptop via USB.
3. If prompted on the iPhone, select **"Trust This Computer"** and enter your passcode.
4. The system will automatically detect the device attachment via OS-level USB events (or via the polling fallback) and display the read-only diagnostic profile.
