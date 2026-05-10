import { useMemo, useState, useEffect, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { generateMaze } from './logic/mazeGen';
import { Player } from './components/Player';
import { Enemy } from './components/Enemy';

// 1. Cinematic Follow Camera
function CinematicCamera({ playerCoords, size }) {
  const offset = (size - 1) / 2;
  useFrame((state) => {
    if (!playerCoords) return;
    const targetY = size > 15 ? size * 0.8 : 12;
    const targetPos = new THREE.Vector3(
      playerCoords.x - offset, 
      targetY, 
      playerCoords.z - offset + 6
    );
    state.camera.position.lerp(targetPos, 0.05);
    state.camera.lookAt(playerCoords.x - offset, 0, playerCoords.z - offset);
  });
  return null;
}

// 2. High-End Maze with Blue Grid Floor
function Maze({ grid, size }) {
  const offset = (size - 1) / 2;
  return (
    <group>
      <gridHelper args={[size * 2, size * 2, "#0088ff", "#001122"]} position={[0, -0.01, 0]} />
      {grid.map((row, y) => row.map((cell, x) => (
        cell === 1 && (
          <mesh key={`${x}-${y}`} position={[x - offset, 0.5, y - offset]}>
            <boxGeometry args={[0.92, 1.2, 0.92]} />
            <meshStandardMaterial color="#020202" emissive="#00ccff" emissiveIntensity={0.3} metalness={1} roughness={0} />
          </mesh>
        )
      )))}
    </group>
  );
}

// 3. Exit Portal (The Goal)
function ExitPortal({ position, size }) {
  const offset = (size - 1) / 2;
  return (
    <mesh position={[position.x - offset, 0.5, position.z - offset]}>
      <torusGeometry args={[0.4, 0.05, 16, 32]} />
      <meshStandardMaterial color="#00ff88" emissive="#00ff88" emissiveIntensity={4} />
    </mesh>
  );
}

export default function App() {
  const [level, setLevel] = useState(1);
  const [gameState, setGameState] = useState('playing'); // 'playing', 'won', 'lost'

  const mazeSize = 11 + (level * 2);
  const aiSpeed = Math.max(150, 900 - (level * 80));
  
  const grid = useMemo(() => generateMaze(mazeSize, mazeSize), [level]);
  const goalCoords = { x: mazeSize - 2, z: mazeSize - 2 };

  const [playerCoords, setPlayerCoords] = useState({ x: 1, z: 1 });
  const [enemyCoords, setEnemyCoords] = useState({ x: mazeSize - 2, y: 1 });

  // Collision and Win Check
  useEffect(() => {
    if (gameState !== 'playing') return;
    if (playerCoords.x === goalCoords.x && playerCoords.z === goalCoords.z) setGameState('won');
    if (playerCoords.x === enemyCoords.x && playerCoords.z === enemyCoords.y) setGameState('lost');
  }, [playerCoords, enemyCoords, gameState, goalCoords]);

  // SUCCESS: Go to next level
  const handleNextLevel = () => {
    setLevel(prev => prev + 1);
    setGameState('playing');
    setPlayerCoords({ x: 1, z: 1 });
  };

  // FAILURE: Reset positions but keep the level the same
  const handleRetry = () => {
    setPlayerCoords({ x: 1, z: 1 });
    setEnemyCoords({ x: mazeSize - 2, y: 1 });
    setGameState('playing');
  };

  if (gameState !== 'playing') {
    const isWin = gameState === 'won';
    return (
      <div style={{ height: '100vh', background: 'black', color: isWin ? '#00ff88' : '#ff4444', display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column', fontFamily: 'monospace' }}>
        <h1 style={{fontSize: '3.5rem', textShadow: `0 0 20px ${isWin ? '#00ff88' : '#ff4444'}`}}>
          {isWin ? `LVL ${level} COMPLETE` : `SYSTEM CRASHED`}
        </h1>
        <div style={{ display: 'flex', gap: '20px', marginTop: '30px' }}>
          <button 
            onClick={isWin ? handleNextLevel : handleRetry} 
            style={{ padding: '15px 40px', background: isWin ? '#00ff88' : '#ff4444', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '1.2rem' }}>
            {isWin ? 'NEXT SIMULATION' : 'RETRY LEVEL'}
          </button>
          {!isWin && (
             <button onClick={() => window.location.reload()} style={{ padding: '15px 25px', background: 'transparent', color: '#555', border: '1px solid #444', cursor: 'pointer' }}>
               QUIT TO LVL 1
             </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#000' }}>
      <Canvas key={level}>
        <Suspense fallback={null}>
          <color attach="background" args={['#020202']} />
          <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
          <ambientLight intensity={0.2} />
          
          <Maze grid={grid} size={mazeSize} />
          <ExitPortal position={goalCoords} size={mazeSize} />

          <Player mazeGrid={grid} onMove={setPlayerCoords} size={mazeSize} />
          <Enemy mazeGrid={grid} playerPos={playerCoords} onMove={setEnemyCoords} speed={aiSpeed} size={mazeSize} />
          
          <CinematicCamera playerCoords={playerCoords} size={mazeSize} />
          
          <EffectComposer>
            <Bloom luminanceThreshold={0.4} mipmapBlur intensity={1.2} />
          </EffectComposer>
          <OrbitControls makeDefault />
        </Suspense>
      </Canvas>
      
      {/* HUD */}
      <div style={{ position: 'absolute', top: 30, left: 30, color: 'white', fontFamily: 'monospace', pointerEvents: 'none', textShadow: '0 0 10px #00ccff' }}>
         <h2 style={{margin: 0, color: '#00ccff', fontSize: '2rem'}}>SIM_LEVEL_{level}</h2>
         <p style={{margin: 0, opacity: 0.7}}>AI_HZ: {(1000/aiSpeed).toFixed(1)}</p>
      </div>
    </div>
  );
  {/* HUD Overlay */}
<div style={{ 
  position: 'absolute', 
  bottom: 30, 
  left: 30, 
  color: 'white', 
  fontFamily: 'monospace', 
  pointerEvents: 'none' 
}}>
  <div style={{ 
    padding: '10px 20px', 
    background: 'rgba(0,0,0,0.5)', 
    border: '1px solid #00ffff',
    color: '#00ffff',
    textShadow: '0 0 5px #00ffff',
    fontSize: '1.2rem'
  }}>
    GHOST_MODULE: [SPACEBAR] {level > 0 ? "READY" : "USED"}
    {/* Note: In a real game you'd pass the hasGhostCharge state up to show it here */}
  </div>
</div>
}