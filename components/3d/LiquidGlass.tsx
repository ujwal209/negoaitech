"use client";
import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useTheme } from "next-themes";

export default function LiquidGlass() {
  const meshRef = useRef<THREE.Mesh>(null!);
  const { theme } = useTheme();
  const isDark = theme === "dark";

  // Creating a high-density plane for smooth waves
  const [positions, initialY] = useMemo(() => {
    const geo = new THREE.PlaneGeometry(30, 30, 64, 64);
    const pos = geo.attributes.position.array as Float32Array;
    const initial = new Float32Array(pos.length);
    for (let i = 0; i < pos.length; i++) initial[i] = pos[i];
    return [pos, initial];
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const pos = meshRef.current.geometry.attributes.position.array as Float32Array;

    for (let i = 0; i < pos.length; i += 3) {
      const x = pos[i];
      const y = pos[i + 1];
      // Professional fluid motion
      pos[i + 2] = Math.sin(x * 0.3 + t * 0.5) * Math.cos(y * 0.3 + t * 0.5) * 1.2;
    }
    meshRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 3, 0, 0]} position={[0, -2, 0]}>
      <planeGeometry args={[30, 30, 64, 64]} />
      <meshStandardMaterial
        color={isDark ? "#00BC7D" : "#00BC7D"}
        wireframe
        transparent
        opacity={isDark ? 0.15 : 0.08}
        roughness={0}
      />
    </mesh>
  );
}