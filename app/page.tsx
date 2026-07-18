import Hero from '@/components/home/Hero';
import StatBar from '@/components/home/StatBar';
import WhatWeDo from '@/components/home/WhatWeDo';
import GroupsPreview from '@/components/home/GroupsPreview';

export default function Home() {
  return (
    <main>
      <Hero />
      <StatBar />
      <WhatWeDo />
      <GroupsPreview />
    </main>
  );
}
