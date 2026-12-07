import { Suspense, type ReactNode } from 'react';
import { serverSession } from '@/lib/auth/session';
import { homeView } from '@/lib/auth/types';
import { HomeContent } from './HomeContent';
import { HomeExperience } from './HomeExperience';
import { PublicTradeStats } from './PublicTradeStats';

export async function HomePage({ banner }: { banner?: ReactNode }) {
  const session = await serverSession();

  return <HomeExperience banner={banner} tradeStats={<Suspense fallback={null}><PublicTradeStats /></Suspense>}>
    <HomeContent signedIn={session.status === 'authenticated'} subscriber={homeView(session) === 'paid'} />
  </HomeExperience>;
}
