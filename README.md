# 🌾 Smart Crop Harvest

**Smart Crop Harvest** is a digital assistant for crop farmers in Uganda. It helps reduce post-harvest losses, connect farmers to markets, and provide expert AI advisory.

---

## 📋 Prerequisites

Before you begin, ensure you have **Node.js** installed on your computer.

1.  **Download Node.js**: Go to [nodejs.org](https://nodejs.org/).
2.  **Install**: Download the "LTS" (Long Term Support) version and follow the installation prompts.
3.  **Verify**: Open a terminal (Command Prompt or PowerShell) and type:
    ```bash
    node -v
    npm -v
    ```
    If you see version numbers, you are ready!

---

## 🚀 Installation Guide

This project has two parts: the **Client** (Frontend) and the **Server** (Backend). You need to install dependencies for both.

### 1. Install Server Dependencies
Open your terminal and run:
```bash
cd server
npm install
```

### 2. Configure Environment Variables
You need a Gemini API key for the AI features to work.
1.  Inside the `server` folder, create a new file named `.env`.
2.  Add your API key inside it like this:
    ```env
    GEMINI_API_KEY=your_actual_api_key_here
    PORT=5000
    ```

### 3. Install Client Dependencies
Open a **new** terminal window (or go back to the root folder) and run:
```bash
cd client
npm install
```

---

## ▶️ How to Start the App

You need to run **two** commands in **two separate** terminal windows.

### Terminal 1: Start the Backend (Server)
```bash
cd server
npm start
```
*You should see: "Server running on port 5000"*

### Terminal 2: Start the Frontend (Client)
```bash
cd client
npm run dev
```
*You will see a local URL, usually `http://localhost:5173/`. Ctrl+Click it to open the app in your browser.*

---

## 📂 Directories Manual

Here is what the folders contain:

*   **`client/`**: Contains the React frontend code.
    *   `src/pages/`: The different screens (Home, Advisory, Marketplace, etc.).
    *   `src/components/`: Reusable UI parts (Header, Footer, Cards).
    *   `src/assets/`: Images and icons.
*   **`server/`**: Contains the Node.js/Express backend code.
    *   `index.js`: The main server file.
    *   `advisoryController.js`: Logic for the AI Chat.
    *   `.env`: **Crucial!** Stores your secret API keys.
*   **`sun dry tomato and powder/`**: Resources/images related to preservation methods.

---

## 🛠️ Troubleshooting

*   **"Command not found"**: Ensure Node.js is installed and added to your PATH.
*   **"EADDRINUSE"**: The port is busy. Close other running node processes.
*   **AI not replying**: Check your `server/.env` file and ensure your `GEMINI_API_KEY` is correct.
