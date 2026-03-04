"use client";
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function VectorField({ theme }: { theme: string | undefined }) {
  const pointsRef = useRef<THREE.Points>(null!);
  
  // High-density grid for a premium "liquid" look
  const gridX = 80;
  const gridZ = 80;
  const count = gridX * gridZ;
  
  const isDark = theme === 'dark' || theme === 'system';
  const brandColor = new THREE.Color("#00BC7D");

  // Generate a structured, evenly spaced grid
  const [positions, initialPositions] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const initialPos = new Float32Array(count * 3);
    
    // Grid spacing
    const spacing = 0.3;
    const offsetX = (gridX * spacing) / 2;
    const offsetZ = (gridZ * spacing) / 2;

    let i = 0;
    for (let x = 0; x < gridX; x++) {
      for (let z = 0; z < gridZ; z++) {
        const xPos = (x * spacing) - offsetX;
        const zPos = (z * spacing) - offsetZ;
        
        pos[i * 3] = xPos;
        pos[i * 3 + 1] = 0; // Initial Y is 0
        pos[i * 3 + 2] = zPos;
        
        initialPos[i * 3] = xPos;
        initialPos[i * 3 + 1] = 0;
        initialPos[i * 3 + 2] = zPos;
        
        i++;
      }
    }
    return [pos, initialPos];
  }, [count]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    
    const time = state.clock.elapsedTime;
    const positionsAttr = pointsRef.current.geometry.attributes.position;
    
    for (let i = 0; i < count; i++) {
      const x = initialPositions[i * 3];
      const z = initialPositions[i * 3 + 2];
      
      // Distance from center for radial waves
      const distance = Math.sqrt(x * x + z * z);
      
      // Complex silky wave math (overlapping sine/cosine waves)
      const radialWave = Math.sin(distance * 0.4 - time * 0.8) * 0.5;
      const directionalWaveX = Math.cos(x * 0.2 + time * 0.5) * 0.4;
      const directionalWaveZ = Math.sin(z * 0.3 + time * 0.3) * 0.3;
      
      // Combine waves for a fluid Y displacement
      const newY = radialWave + directionalWaveX + directionalWaveZ;
      
      positionsAttr.setY(i, newY);
    }
    
    positionsAttr.needsUpdate = true;
    
    // Slow, elegant rotation of the entire field
    pointsRef.current.rotation.y = time * 0.05;
  });

  return (
    <group rotation={[0.4, 0, 0]} position={[0, -1.5, 0]}>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute 
            attach="attributes-position" 
            count={positions.length / 3} 
            array={positions} 
            itemSize={3} 
          />
        </bufferGeometry>
        <pointsMaterial 
          size={isDark ? 0.05 : 0.04} 
          color={brandColor} 
          transparent 
          opacity={isDark ? 0.6 : 0.4} 
          sizeAttenuation={true}
          // Additive blending makes overlapping points glow beautifully
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}