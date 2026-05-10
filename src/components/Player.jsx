import { useState, useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function Player({ mazeGrid, onMove, size }) {
  const offset = (size - 1) / 2;
  const [pos, setPos] = useState({ x: 1, z: 1 });
  const [isGhost, setIsGhost] = useState(false);
  const [hasGhostCharge, setHasGhostCharge] = useState(true);
  const meshRef = useRef();

  // Reset ghost charge when the maze size (level) changes
  useEffect(() => {
    setPos({ x: 1, z: 1 });
    onMove({ x: 1, z: 1 });
    setHasGhostCharge(true);
    setIsGhost(false);
  }, [size]);

  useFrame(() => {
    if (meshRef.current) {
      const targetPos = new THREE.Vector3(pos.x - offset, 0.5, pos.z - offset);
      meshRef.current.position.lerp(targetPos, 0.2); 
    }
  });

  useEffect(() => {
    const handleKeyDown = (e) => {
      let { x, z } = pos;
      const key = e.key.toLowerCase();

      // Trigger Ghost Mode
      if (e.code === 'Space' && hasGhostCharge && !isGhost) {
        setIsGhost(true);
        setHasGhostCharge(false);
        // Turn off ghost mode after 2 seconds
        setTimeout(() => setIsGhost(false), 2000);
        return;
      }

      if (key === 'w' || key === 'arrowup') z -= 1;
      else if (key === 's' || key === 'arrowdown') z += 1;
      else if (key === 'a' || key === 'arrowleft') x -= 1;
      else if (key === 'd' || key === 'arrowright') x += 1;

      // Logic: If Ghosting, ignore walls. If not, check walls.
      if (isGhost || (mazeGrid?.[z]?.[x] === 0)) {
        // Ensure player doesn't walk out of bounds
        if (x >= 0 && x < size && z >= 0 && z < size) {
          setPos({ x, z });
          onMove({ x, z });
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pos, mazeGrid, onMove, isGhost, hasGhostCharge, size]);

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[0.35, 64, 64]} />
      <meshStandardMaterial 
        color={isGhost ? "#00ffff" : "#ff00ff"} 
        emissive={isGhost ? "#00ffff" : "#ff00ff"} 
        emissiveIntensity={isGhost ? 2 : 8}
        transparent={true}
        opacity={isGhost ? 0.4 : 1}
      />
      <pointLight color={isGhost ? "#00ffff" : "#ff00ff"} intensity={isGhost ? 5 : 15} distance={5} />
    </mesh>
  );
}