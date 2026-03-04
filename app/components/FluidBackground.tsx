"use client";

import React, { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useTheme } from "next-themes";

const FluidMesh = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  const color = useMemo(() => new THREE.Color("#00BC7D"), []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: color },
      uOpacity: { value: 0.15 },
    }),
    [color]
  );

  useFrame((state) => {
    if (meshRef.current) {
      const material = meshRef.current.material as THREE.ShaderMaterial;
      if (material.uniforms) {
        material.uniforms.uTime.value = state.clock.elapsedTime * 0.3;
      }
    }
  });

  const vertexShader = `
    varying vec2 vUv;
    uniform float uTime;
    void main() {
      vUv = uv;
      vec3 pos = position;
      float freq = 1.5;
      float amp = 0.5;
      pos.z += sin(pos.x * freq + uTime) * amp;
      pos.z += cos(pos.y * freq + uTime * 0.7) * amp;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `;

  const fragmentShader = `
    uniform vec3 uColor;
    uniform float uOpacity;
    void main() {
      gl_FragColor = vec4(uColor, uOpacity);
    }
  `;

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2.2, 0, 0]} position={[0, -2, -3]} scale={[25, 25, 25]}>
      <planeGeometry args={[25, 25, 80, 80]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent={true}
        wireframe={true}
      />
    </mesh>
  );
};

export default function FluidBackground() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <Canvas camera={{ position: [0, 2, 5], fov: 60 }}>
      <fog attach="fog" args={[isDark ? '#0A0A0A' : '#f4f4f5', 2, 8]} />
      <FluidMesh />
    </Canvas>
  );
}
