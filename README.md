# 🎮 3D Maze Runner

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react)
![ThreeJS](https://img.shields.io/badge/Three.js-black?style=for-the-badge&logo=three.js)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite)

A futuristic cyberpunk-style 3D maze game built with React Three Fiber and Three.js.

![Game Banner](./src/assets/mazegame.png)

---

## 🚀 Features

- 🧠 Enemy AI with pathfinding
- 🌌 Futuristic neon cyberpunk visuals
- 🎥 Smooth 3D camera controls
- 🧩 Procedurally rendered maze
- ✨ Bloom lighting and post-processing
- ⚡ Built with Vite for fast performance

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React | Frontend UI |
| Vite | Build Tool |
| Three.js | 3D Rendering |
| React Three Fiber | React renderer for Three.js |
| Drei | Useful R3F helpers |
| Postprocessing | Visual effects |

---

## 🧠 Algorithmic Implementation

### Procedural Maze Generation
*   **Recursive Backtracking (DFS):** The maze is generated using a stack-based Depth-First Search. This ensures a "perfect maze" with a guaranteed path from start to finish and no isolated loops.

### Autonomous Enemy AI
*   **A* (A-Star) Pathfinding:** The enemy calculates the mathematically shortest path to the player using the A* algorithm.
*   **Heuristic:** It utilizes **Manhattan Distance** ($|x1 - x2| + |y1 - y2|$) for efficient real-time calculation within the React frame loop.

___

## 📦 Installation

Clone the repository:

```bash
git clone https://github.com/CipherCoded-Dev/3d-maze-runner.git
```

Go into the project directory:

```bash
cd 3d-maze-runner
```

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

---

## 🧪 Build for Production

```bash
npm run build
```

---

## 🎯 Future Improvements

- Multiplayer support
- Better enemy AI
- Sound effects and music
- Mobile controls
- Multiple difficulty levels
- Procedural maze generation

---

## 📁 Project Structure

```text
ZEN-MAZE/
│
├── public/
│
├── src/
│   ├── assets/
│   │   └── hero.png
│   │
│   ├── components/
│   │   ├── Enemy.jsx
│   │   └── Player.jsx
│   │
│   ├── logic/
│   │   ├── mazeGen.js
│   │   └── pathfinding.js
│   │
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── .gitignore
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

---

## 🌐 Live Demo

## 🌐 Live Demo

## 🌐 Live Demo

[Play the Game](https://3d-maze-runner.vercel.app)


---

## 👨‍💻 Author

**Khushbu**
📧 [khushbuchandr2161@gmail.com](mailto:khushbuchandr2161@gmail.com)
🔗 LinkedIn: [Khushbu](https://linkedin.com/in/khushbu-89a365377)
🌐 GitHub: [CipherCoded-Dev](https://github.com/CipherCoded-Dev)

---
