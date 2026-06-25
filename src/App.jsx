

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
  const [hasStarted, setHasStarted] = useState(false); // <--- WEEK 2: START MENU SWITCH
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
    if (gameState !== 'playing' || !hasStarted) return;
    if (playerCoords.x === goalCoords.x && playerCoords.z === goalCoords.z) setGameState('won');
    if (playerCoords.x === enemyCoords.x && playerCoords.z === enemyCoords.y) setGameState('lost');
  }, [playerCoords, enemyCoords, gameState, goalCoords, hasStarted]);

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
    const accentColor = isWin ? '#00ff88' : '#ff3333';
    const glowColor = isWin ? 'rgba(0, 255, 136, 0.3)' : 'rgba(255, 51, 51, 0.3)';

    return (
      <div style={{ 
        height: '100vh', 
        width: '100vw',
        background: '#030303', 
        color: '#ffffff', 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        flexDirection: 'column', 
        fontFamily: 'monospace',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: `inset 0 0 100px rgba(${isWin ? '0,255,136' : '255,51,51'}, 0.15)`
      }}>
        {/* Futuristic Grid Overlay Background */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, width: '100%', height: '100%',
          backgroundImage: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))',
          backgroundSize: '100% 4px, 6px 100%',
          opacity: 0.4,
          pointerEvents: 'none'
        }} />

        {/* Tech Header Tag */}
        <span style={{ color: accentColor, letterSpacing: '0.3em', fontSize: '0.9rem', marginBottom: '10px', textShadow: `0 0 8px ${accentColor}` }}>
          {isWin ? '// SIMULATION_SUCCESS' : '// SECURITY_BREACH_DETECTED'}
        </span>

        {/* Main Status Text */}
        <h1 style={{
          fontSize: '4rem', 
          margin: 0,
          fontWeight: '900',
          letterSpacing: '0.1em',
          color: accentColor,
          textShadow: `0 0 20px ${accentColor}, 0 0 40px ${glowColor}`,
          animation: isWin ? 'none' : 'glitch 1s infinite'
        }}>
          {isWin ? `CORE_UNLOCKED` : `SYSTEM_CRASH`}
        </h1>

        <p style={{ color: '#666', marginTop: '10px', marginBottom: '40px', letterSpacing: '0.05em' }}>
          {isWin ? `PROCEED TO DATA_LAYER_0${level + 1}` : `AGENT_INTERCEPTED AT LAYER_0${level}`}
        </p>

        {/* Interactive Control Deck */}
        <div style={{ display: 'flex', gap: '20px', zIndex: 10 }}>
          <button 
            onClick={isWin ? handleNextLevel : handleRetry} 
            style={{ 
              padding: '16px 45px', 
              background: accentColor, 
              color: '#000', 
              border: 'none', 
              cursor: 'pointer', 
              fontWeight: 'bold', 
              fontSize: '1.1rem',
              letterSpacing: '0.1em',
              boxShadow: `0 0 20px ${accentColor}`,
              transition: '0.2s',
              fontFamily: 'monospace'
            }}
            onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
            onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
          >
            {isWin ? 'NEXT_SIMULATION >' : 'REBOOT_CORE_'}
          </button>

          {!isWin && (
             <button 
               onClick={() => window.location.reload()} 
               style={{ 
                 padding: '16px 30px', 
                 background: 'transparent', 
                 color: '#888', 
                 border: '1px solid #444', 
                 cursor: 'pointer',
                 fontFamily: 'monospace',
                 fontSize: '1rem',
                 transition: '0.2s'
               }}
               onMouseEnter={(e) => { e.target.style.borderColor = '#ffffff'; e.target.style.color = '#ffffff'; }}
               onMouseLeave={(e) => { e.target.style.borderColor = '#444'; e.target.style.color = '#888'; }}
             >
               TERMINATE
             </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#000', position: 'relative' }}>
      
      {/* INTERACTIVE GLOWING CYBERPUNK START OVERLAY */}
      {!hasStarted && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          backgroundColor: '#050505',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 999,
          fontFamily: 'monospace'
        }}>
          <h1 style={{ color: '#00ffff', letterSpacing: '0.2em', fontSize: '2.8rem', marginBottom: '10px', textShadow: '0 0 15px #00ffff' }}>
            A*ESTHETIC ENGINE v1.0
          </h1>
          <p style={{ color: '#666', marginBottom: '40px', letterSpacing: '0.1em' }}>
            Procedural Labyrinth & AI Pathfinding Simulation
          </p>
          <button 
            onClick={() => setHasStarted(true)}
            style={{
              padding: '15px 35px',
              background: 'transparent',
              border: '2px solid #ff007f',
              color: '#ff007f',
              fontSize: '1.2rem',
              cursor: 'pointer',
              boxShadow: '0 0 15px #ff007f',
              fontWeight: 'bold',
              letterSpacing: '0.1em',
              transition: '0.3s'
            }}
          >
            INITIALIZE MATRIX
          </button>
        </div>
      )}

      <Canvas key={level}>
        <Suspense fallback={null}>
          <color attach="background" args={['#020202']} />
          <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
          <ambientLight intensity={0.2} />
          
          <Maze grid={grid} size={mazeSize} />
          <ExitPortal position={goalCoords} size={mazeSize} />

          {/* Only let entities run internal operations if simulation state has started */}
          {hasStarted && (
            <>
              <Player mazeGrid={grid} onMove={setPlayerCoords} size={mazeSize} />
              <Enemy mazeGrid={grid} playerPos={playerCoords} onMove={setEnemyCoords} speed={aiSpeed} size={mazeSize} />
            </>
          )}
          
          <CinematicCamera playerCoords={playerCoords} size={mazeSize} />
          
          <EffectComposer>
            <Bloom luminanceThreshold={0.4} mipmapBlur intensity={1.2} />
          </EffectComposer>
          <OrbitControls makeDefault />
        </Suspense>
      </Canvas>
      
      {/* TOP HUD */}
      <div style={{ position: 'absolute', top: 30, left: 30, color: 'white', fontFamily: 'monospace', pointerEvents: 'none', textShadow: '0 0 10px #00ccff' }}>
         <h2 style={{margin: 0, color: '#00ccff', fontSize: '2rem'}}>SIM_LEVEL_{level}</h2>
         <p style={{margin: 0, opacity: 0.7}}>AI_HZ: {(1000/aiSpeed).toFixed(1)}</p>
      </div>

      {/* CYBERPUNK HUD OVERLAY */}
      <div style={{ 
        position: 'absolute', 
        bottom: 30, 
        left: 30, 
        fontFamily: 'monospace', 
        pointerEvents: 'none',
        display: 'flex',
        flexDirection: 'column',
        gap: '5px'
      }}>
        {/* Status Label */}
        <span style={{ color: '#ff007f', fontSize: '0.8rem', letterSpacing: '0.15em', textShadow: '0 0 5px #ff007f' }}>
          // QUANTUM_PHASE_STATUS
        </span>
        
        {/* Glowing Module Border Box */}
        <div style={{ 
          padding: '12px 24px', 
          background: 'rgba(2, 8, 16, 0.75)', 
          borderLeft: '4px solid #00ffff',
          borderRight: '1px solid rgba(0, 255, 255, 0.3)',
          borderTop: '1px solid rgba(0, 255, 255, 0.3)',
          borderBottom: '1px solid rgba(0, 255, 255, 0.3)',
          color: '#ffffff',
          fontSize: '1.1rem',
          letterSpacing: '0.05em',
          display: 'flex',
          alignItems: 'center',
          gap: '15px',
          boxShadow: 'inset 0 0 15px rgba(0, 255, 255, 0.1), 0 0 15px rgba(0, 255, 255, 0.15)',
          clipPath: 'polygon(0 0, 95% 0, 100% 25%, 100% 100%, 0 100%)'
        }}>
          <span style={{ color: '#00ffff', fontWeight: 'bold', textShadow: '0 0 8px #00ffff' }}>
            GHOST_MODULE:
          </span>
          <span style={{ background: 'rgba(0, 255, 255, 0.2)', padding: '2px 8px', borderRadius: '3px', color: '#00ffff', fontSize: '0.9rem', border: '1px solid #00ffff' }}>
            SPACEBAR
          </span>
          <span style={{ color: '#00ff88', fontWeight: 'bold', textShadow: '0 0 8px #00ff88', letterSpacing: '2px' }}>
            ● READY
          </span>
        </div> 
      </div>

    </div>
  );
}