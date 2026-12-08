import { farmPlan } from './plans.ts';

interface Protocol {
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  mcap_usd: number | null;
  listed_at: string | null;
  gecko_id: string | null;
  symbol: string | null;
}

export interface Snapshot {
  as_of: string;
  source: string;
  floor_usd: number;
  protocols: Protocol[];
  watchlist: string[];
}

function median(values: number[]) {
  const sorted = [...values].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function clamp(value: number, low: number, high: number) {
  return Math.min(high, Math.max(low, value));
}

const excludedExpansionCategories = new Set([
  'CEX', 'Bridge', 'Cross Chain Bridge', 'Canonical Bridge', 'Liquid Staking',
  'Liquid Restaking', 'Restaked BTC', 'Stablecoin Wrapper'
]);

function isExpansionCandidate(protocol: Protocol) {
  return !excludedExpansionCategories.has(protocol.category ?? '') &&
    !/\b(wrapped|staked|staking)\b|\s(?:v?\d+\.\d+|v\d+)$/i.test(protocol.name) &&
    !/^(Binance|Coinbase|Bybit|Kraken|Bitget|OKX|Bitfinex|Gemini)\b/i.test(protocol.name);
}

export function rankProtocols(snapshot: Snapshot) {
  const watchlist = new Set(snapshot.watchlist);
  const recorded = (p: Protocol) => Boolean(p.gecko_id || p.symbol);
  const peers = snapshot.protocols.filter(p => recorded(p) && (p.mcap_usd ?? 0) > 0 && p.tvl_usd > 0);
  const ratio = (p: Protocol) => p.mcap_usd! / p.tvl_usd;
  const market = peers.length ? median(peers.map(ratio)) : 0.5;
  const categoryRatios = new Map<string | null, number[]>();
  for (const peer of peers) {
    const values = categoryRatios.get(peer.category) ?? [];
    values.push(ratio(peer));
    categoryRatios.set(peer.category, values);
  }
  const selected = snapshot.protocols.filter(p => watchlist.has(p.slug) || (!recorded(p) && isExpansionCandidate(p)) ||
    (recorded(p) && p.tvl_usd >= snapshot.floor_usd && (p.mcap_usd ?? 0) > 0));
  const rows = selected.map(p => {
    const cohort = watchlist.has(p.slug) ? 'Watchlist' : recorded(p) ? 'Recorded token' : 'Expansion';
    const comparable = categoryRatios.get(p.category) ?? [];
    const peerWeight = comparable.length / (comparable.length + 8);
    const multiple = clamp((1 - peerWeight) * market + peerWeight *
      (comparable.length ? median(comparable) : market), 0.12, 2.5);
    const age = p.listed_at
      ? Math.max(0, Math.floor((Date.parse(snapshot.as_of) - Date.parse(p.listed_at)) / 86400000))
      : null;
    const momentum = 1 + clamp(p.change_7d ?? 0, -25, 25) / 100;
    const maturity = age === null ? 1 : 0.75 + 0.5 * Math.min(age / 730, 1);
    const estimate = p.tvl_usd * multiple * momentum * maturity;
    const value = Math.round(clamp(estimate, 1, 100_000_000_000_000));
    return {
      ...p,
      cohort,
      peer_count: comparable.length,
      multiple,
      momentum,
      maturity,
      age_days: age,
      implied_value_usd: value,
      farm_steps: farmPlan(p, cohort)
    };
  });
  rows.sort((a, b) => b.implied_value_usd - a.implied_value_usd || (a.slug < b.slug ? -1 : 1));
  return rows.map((row, index) => ({ ...row, rank: index + 1 }));
}
