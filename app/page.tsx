import Hero from '@/components/home/Hero';
import StatBar from '@/components/home/StatBar';
import WhatWeDo from '@/components/home/WhatWeDo';
import ClubsOrbit from '@/components/home/ClubsOrbit';
import CompetitionsStrip from '@/components/home/CompetitionsStrip';
import MediaPreview from '@/components/home/MediaPreview';
import JoinCta from '@/components/home/JoinCta';

export default function Home() {
  return (
    <main>
      <Hero />
      <StatBar />
      <WhatWeDo />
      <ClubsOrbit />
      <CompetitionsStrip />
      <MediaPreview />
      <JoinCta />
    </main>
  );
}
