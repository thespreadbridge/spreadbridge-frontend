import type { Metadata } from 'next';
import { HomePage } from '@/components/home-v6/HomePage';

export const metadata: Metadata = {
  title: { absolute: '스프레드브리지 베타' },
  robots: { index: false, follow: false },
};

export default function BetaHome() {
  return <HomePage banner={
    <section className="beta-banner" aria-label="베타 테스트 안내">
      <div className="wrap beta-banner-inner">
        <span className="beta-badge" aria-hidden="true">BETA</span>
        <p className="beta-banner-copy"><strong>스프레드브리지 베타 테스트</strong><span>Google 계정으로 참여할 수 있어요.</span></p>
        <a className="btn primary" href="/login/?next=%2Fpayments%2F">베타 참여하기</a>
      </div>
    </section>
  } />;
}
