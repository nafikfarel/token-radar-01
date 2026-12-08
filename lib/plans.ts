const actions: Record<string, string> = {
  'Risk Curators': 'Find the curator by name inside a supported lending marketplace. Read collateral caps and available liquidity, then supply to one open curated vault.',
  'Onchain Capital Allocator': 'Open a public allocation vault. Check its strategy exposures and redemption queue, then deposit one supported asset and save the share receipt.',
  Lending: 'Check supply caps and available cash for a supported stable asset. Supply once and leave borrowing disabled.',
  'Dexs': 'Compare the swap quote with the expected output and reject over 0.5% price impact. Make one small swap through a liquid pool.',
  'Liquidity Manager': 'Read the range, fee tier and withdrawal conditions. If the managed pool fits your risk budget, deposit its supported pair and save the share receipt.',
  'CDP': 'Review accepted collateral, liquidation thresholds and the redemption route. If a direct swap and redemption are supported, test a small amount without opening debt.',
  'Collateral Markets': 'Verify the vault accepts your collateral, who controls allocation and whether its withdrawal queue is open. Use one unlocked public vault if available.',
  'RWA': 'Read the issuer terms, access rules and cash redemption window. If eligible, try the smallest public subscription within your budget and retain the receipt.',
  'Basis Trading': 'Check counterparty exposure, strategy leverage and the earliest exit date. Use only a public vault with a defined redemption route and no additional user leverage.',
  'CeDeFi': 'Identify the custodian and confirm who can pause withdrawals. If the product has a public deposit and direct redemption route, try the smallest supported deposit.',
  'Stablecoin Wrapper': 'Check the underlying asset and live unwrap quote. Wrap one small amount only if the reverse route is available on the same network.',
  'Stablecoin Issuer': 'Check reserves and supported redemptions. Test the smallest public mint or swap only if there is an accessible exit route.',
  Chain: 'Check the canonical wallet instructions. If you already have native funds, make a small transfer to your own second address and verify finality in the chain explorer.',
  Payments: 'Check the invoice expiry, routing fees and accessible off-ramp. Try a small payment to an invoice you control if the app supports it.',
  'Staking Pool': 'Check operator fees, lockup and minimum stake. Stake the minimum only if you can tolerate the documented unlock period.',
  'Liquid Staking': 'Check validator allocation and unstaking delay. Compare direct redemption with the secondary quote before a small stake.',
  Restaking: 'Review the operator, slashing exposure and withdrawal delay. If acceptable, use the smallest public deposit and record its unlock date.',
  Insurance: 'Read the cover exclusions and claim assessment terms. Price a quote first and proceed only if the premium buys coverage you actually need.',
  'Governance Incentives': 'Inspect the active incentive terms and lock expiry. Vote or delegate only if you already hold eligible voting power and understand the unlock rules.',
  Bridge: 'Check the supported asset route, destination gas and finality. If both sides are funded and the return route is available, test the smallest transferable amount.',
  Yield: 'Check the deposit asset, strategy and available withdrawals. Try a single public vault whose redemption can be tested within your budget.'
};

export function farmPlan(
  p: { name: string; category: string | null; chains: string[] },
  cohort: string
) {
  const networks = p.chains.slice(0, 3).join(', ') || 'the officially documented network';
  const fee = p.chains.every(chain => ['Ethereum', 'Bitcoin'].includes(chain))
    ? '$15' : '$5';
  const followup = cohort === 'Recorded token'
    ? 'Read current incentive rules for existing users before returning. Record rewards and fees separately and check whether withdrawals or claims require another transaction.'
    : 'Save the transaction hash and check announcements weekly for 2–4 weeks, about 5 minutes per check. Use it again only if useful or if published eligibility warrants it.';
  return [
    `Verify ${p.name}'s official docs and public access on ${networks}. Check whether a token or rewards program is already disclosed. Allow 10–15 minutes and spend $0 on this check.`,
    `${actions[p.category ?? ''] ?? 'Find a documented public feature with a clear fee and reversal route. If eligibility or contract addresses are unclear, stop after reviewing the documentation.'} Allow 10–20 minutes, cap principal at $50 and estimated round-trip fees at ${fee}.`,
    'Before committing more, reverse the test where supported. Record actual fees and settlement time and revoke any unused spending allowance. Allow 5–15 minutes of active work plus any documented settlement or unlock delay.',
    followup
  ];
}
