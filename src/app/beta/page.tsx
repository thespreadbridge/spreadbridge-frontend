import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { Brand } from '@/components/brand';
import { BetaSubscriptionPanel } from '@/components/site/BetaSubscriptionPanel';
import { ACCESS_COOKIE } from '@/lib/auth/cookies';
import { serverSession } from '@/lib/auth/session';
import { homeView } from '@/lib/auth/types';
import { subscriptionCatalog } from '@/lib/subscription-catalog';
import './beta.css';

export const metadata: Metadata = {
  title: { absolute: '스프레드브리지 베타' },
  robots: { index: false, follow: false },
};

async function BetaContent() {
  const session = await serverSession();

  if (session.status === 'guest' || session.status === 'refresh_required') {
    return <>
      <p>Google 계정으로 베타에 참여하세요. 참여를 완료하면 설치 매뉴얼과 블로그를 볼 수 있습니다.</p>
      <a className="btn primary lg beta-sign-in" href="/login/?next=%2Fbeta%2F">Google 계정으로 시작하기</a>
    </>;
  }
  if (session.status !== 'authenticated' || !session.subscription) {
    return <p role="status">계정 정보를 불러오지 못했습니다. 잠시 후 새로고침해 주세요.</p>;
  }
  if (homeView(session) === 'paid') {
    return <>
      <p>{session.subscription.betaActive ? '무료 베타 이용 중입니다. 같은 계정으로 데스크톱 앱을 이용할 수 있습니다.' : '설치와 거래 설정에 필요한 자료를 확인하세요.'}</p>
      <nav className="beta-resources" aria-label="베타 이용 자료">
        <Link href="/manuals/"><strong>설치 매뉴얼</strong><span>프로그램 설치와 API 연결</span></Link>
        <Link href="/blog/"><strong>블로그</strong><span>스프레드 거래와 앱 사용법</span></Link>
      </nav>
    </>;
  }

  const { role, emailVerified, customerStatus } = session.user;
  if (role !== 'OWNER' || !emailVerified || customerStatus !== 'ACTIVE') {
    return <p role="status">이메일 인증을 완료한 활성 계정의 소유자만 베타에 참여할 수 있습니다.</p>;
  }
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  const catalog = await subscriptionCatalog(token);
  if (!catalog) return <p role="status">베타 정보를 불러오지 못했습니다. 잠시 후 새로고침해 주세요.</p>;
  if (!catalog.beta) return <p role="status">현재 무료 베타 신청을 받고 있지 않습니다.</p>;

  return <BetaSubscriptionPanel beta={catalog.beta} active={false} canEnroll />;
}

export default function BetaHome() {
  return <main className="beta-page">
    <div className="beta-shell">
      <div className="beta-brand"><Brand /><span className="beta-label" aria-hidden="true">BETA</span></div>
      <section className="beta-card" aria-labelledby="beta-page-title">
        <h1 id="beta-page-title">스프레드브리지 베타</h1>
        <BetaContent />
      </section>
    </div>
  </main>;
}
