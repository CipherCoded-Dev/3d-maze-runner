import { useState, useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getNextMoveAStar } from '../logic/pathfinding';

export function Enemy({ mazeGrid, playerPos, onMove, speed, size }) {
  const offset = (size - 1) / 2;
  const [pos, setPos] = useState({ x: size - 2, y: 1 });
  const meshRef = useRef();

  useFrame(() => {
    if (meshRef.current) {
      const targetPos = new THREE.Vector3(pos.x - offset, 0.5, pos.y - offset);
      meshRef.current.position.lerp(targetPos, 0.1); 
    }
  });

  useEffect(() => {
    setPos({ x: size - 2, y: 1 });
  }, [size]);

  useEffect(() => {
    if (!mazeGrid?.length || !playerPos) return;
    const moveTimer = setInterval(() => {
      const target = { x: Math.round(playerPos.x), y: Math.round(playerPos.z) };
      const currentAI = { x: Math.round(pos.x), y: Math.round(pos.y) };
      const nextStep = getNextMoveAStar(currentAI, target, mazeGrid);
      if (nextStep) {
        setPos(nextStep);
        onMove(nextStep);
      }
    }, speed);
    return () => clearInterval(moveTimer);
  }, [pos, playerPos, mazeGrid, speed]);

  return (
    <mesh ref={meshRef}>
      <octahedronGeometry args={[0.35, 0]} />
      <meshStandardMaterial color="#ffaa00" emissive="#ffaa00" emissiveIntensity={10} />
      <pointLight color="#ffaa00" intensity={20} distance={4} />
    </mesh>
  );
}