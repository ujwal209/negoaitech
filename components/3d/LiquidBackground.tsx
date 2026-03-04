"use client";
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useTheme } from 'next-themes';

export default function LiquidBackground() {
  const { theme } = useTheme();
  const pointsRef = useRef<THREE.Points>(null!);
  
  // Massive grid to cover the full viewport
  const count = 5000;
  const isDark = theme === 'dark' || theme === 'system';
  const brandColor = new THREE.Color("#00BC7D");

  const [positions, initialPositions] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const step = Math.sqrt(count);
    let i = 0;
    for (let x = 0; x < step; x++) {
      for (let z = 0; z < step; z++) {
        // Wider spread for full screen
        pos[i * 3] = (x - step / 2) * 0.8;
        pos[i * 3 + 1] = -2; // Sit lower on the screen
        pos[i * 3 + 2] = (z - step / 2) * 0.8;
        i++;
      }
    }
    return [pos, new Float32Array(pos)];
  }, [count]);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    const positionsAttr = pointsRef.current.geometry.attributes.position;

    for (let i = 0; i < count; i++) {
      const x = initialPositions[i * 3];
      const z = initialPositions[i * 3 + 2];
      
      // Slow, luxurious wave motion
      const wave1 = Math.sin(x * 0.2 + time * 0.3) * 0.8;
      const wave2 = Math.sin(z * 0.15 + time * 0.2) * 0.8;
      const wave3 = Math.sin((x + z) * 0.1 + time * 0.15) * 0.5;
      
      positionsAttr.setY(i, wave1 + wave2 + wave3 - 2);
    }
    positionsAttr.needsUpdate = true;
    pointsRef.current.rotation.y = time * 0.02; // Very slow rotation
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={positions.length / 3} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={isDark ? 0.08 : 0.05}
        color={brandColor}
        transparent
        opacity={isDark ? 0.3 : 0.15}
        sizeAttenuation={true}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}