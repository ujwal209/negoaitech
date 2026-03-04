"use client";

import React, { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useTheme } from "next-themes";

// Import your modular components
import VectorField from '@/components/3d/VectorField';
import Navbar from '@/components/landing/Navbar';
import HeroSection from '@/components/landing/HeroSection';
import FeaturesSection from '@/components/landing/FeaturesSection';
import EcosystemSection from '@/components/landing/EcosystemSection';
import MetricsSection from '@/components/landing/MetricsSection';
import CtaSection from '@/components/landing/CtaSection';

export default function LandingPage() {
  const [mounted, setMounted] = useState(false);
  const { theme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="relative min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-50 selection:bg-emerald-500/30 transition-colors duration-300 font-sans overflow-x-hidden">
      
      {/* GRID BACKGROUND */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-[0.03] dark:opacity-[0.05]" 
           style={{ backgroundImage: 'linear-gradient(to right, #888 1px, transparent 1px), linear-gradient(to bottom, #888 1px, transparent 1px)', backgroundSize: '40px 40px' }}>
      </div>

      {/* 3D CANVAS BACKGROUND */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Canvas camera={{ position: [0, 3, 6], fov: 45 }}>
          <ambientLight intensity={1} />
          <VectorField theme={theme} />
        </Canvas>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,#fafafa_80%)] dark:bg-[radial-gradient(circle_at_center,transparent_20%,#000000_80%)]" />
      </div>

      <Navbar />

      <main className="relative z-10 pt-24">
        <HeroSection />
        <FeaturesSection />
        <EcosystemSection />
        <MetricsSection />
        <CtaSection />
      </main>
      
    </div>
  );
}