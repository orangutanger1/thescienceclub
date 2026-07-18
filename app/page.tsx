import Hero from '@/components/home/Hero';
import StatBar from '@/components/home/StatBar';
import WhatWeDo from '@/components/home/WhatWeDo';
import GroupsPreview from '@/components/home/GroupsPreview';
import AstroBowlBand from '@/components/home/AstroBowlBand';
import CompetitionsStrip from '@/components/home/CompetitionsStrip';
import MediaPreview from '@/components/home/MediaPreview';
import JoinCta from '@/components/home/JoinCta';

export default function Home() {
  return (
    <main>
      <Hero />
      <StatBar />
      <WhatWeDo />
      <GroupsPreview />
      <AstroBowlBand />
      <CompetitionsStrip />
      <MediaPreview />
      <JoinCta />
    </main>
  );
}
