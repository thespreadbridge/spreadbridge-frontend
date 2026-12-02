import { backend } from '@/lib/auth/backend';

interface TradeStats {
  closedTrades: number;
  profitableTradeRate: number | null;
  updatedAt: string;
}

const countFormat = new Intl.NumberFormat('ko-KR');
const rateFormat = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 1 });
const dateFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul', dateStyle: 'short' });

async function readStats(): Promise<TradeStats | null> {
  try {
    const response = await backend('/public/trade-stats', {}, 1500);
    if (!response.ok) return null;
    const stats: TradeStats | null = (await response.json()).stats;
    if (!stats || !Number.isSafeInteger(stats.closedTrades) || stats.closedTrades < 0 ||
      (stats.profitableTradeRate !== null &&
        (!Number.isFinite(stats.profitableTradeRate) || stats.profitableTradeRate < 0 || stats.profitableTradeRate > 100)) ||
      typeof stats.updatedAt !== 'string' || !Number.isFinite(Date.parse(stats.updatedAt))) return null;
    return stats;
  } catch {
    return null;
  }
}

export async function PublicTradeStats() {
  const stats = await readStats();
  if (!stats) return null;

  const date = dateFormat.format(new Date(stats.updatedAt)).replaceAll('-', '.');
  const count = countFormat.format(stats.closedTrades);
  const digits = String(stats.closedTrades).length;
  // Scale unusually long counts to the available column width before they can wrap.
  const countWidth = digits * 0.66 + (count.length - digits) * 0.32;
  const countSize = digits > 4
    ? { fontSize: `min(1em, calc((100cqi - var(--trade-stats-unit-size) - 10px) / ${countWidth}))` }
    : undefined;
  return <section className="wrap public-trade-stats" aria-label="전체 회원 실거래 통계">
    <div className="public-trade-stats-panel">
      <dl className="public-trade-stats-values">
        <div>
          <dt>누적 실거래 건수</dt>
          <dd className="public-trade-stats-value">
            <span style={countSize}>{count}</span><span className="public-trade-stats-unit">건</span>
          </dd>
        </div>
        <div>
          <dt>거래 승률</dt>
          {stats.profitableTradeRate === null
            ? <dd className="public-trade-stats-unavailable">{stats.closedTrades ? '손익 집계 중' : '집계 대상 없음'}</dd>
            : <dd className="public-trade-stats-value">
              <span>{rateFormat.format(stats.profitableTradeRate)}</span><span className="public-trade-stats-unit">%</span>
            </dd>}
        </div>
      </dl>
      <p className="public-trade-stats-basis">
        전체 회원 · 서비스 시작일부터 <time dateTime={stats.updatedAt}>{date}</time>까지 · 실거래 최종 청산 기준 · 수수료 반영
      </p>
    </div>
  </section>;
}
