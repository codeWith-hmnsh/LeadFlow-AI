'use client';

import React from 'react';
import { BackgroundPaths } from '@/components/ui/background-paths';

interface LandingHeroProps {
  onLaunch: () => void;
}

export function LandingHero({ onLaunch }: LandingHeroProps) {
  return (
    <div className="min-h-screen w-full bg-black text-white flex items-center justify-center overflow-hidden">
      <BackgroundPaths
        title="GrowEasy LeadFlow AI"
        buttonText="Proceed to LeadFlow Engine ➔"
        onLaunch={onLaunch}
      />
    </div>
  );
}
