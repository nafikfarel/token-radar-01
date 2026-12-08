const byId = id => document.getElementById(id);
const board = window.RADAR;
const params = new URLSearchParams(location.search);
const available = ['Watchlist', 'Expansion', 'Recorded token', 'All'];
let cohort = available.includes(params.get('cohort')) ? params.get('cohort') : 'Watchlist';
let selected = params.get('protocol');
let expanded = false;
let page = 0;
const pageSize = 8;
const search = byId('search');
const category = byId('category');
const network = byId('network');
const sort = byId('sort');
const dollars = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 2
});
const money = value => value == null ? '—' : dollars.format(value);
const change = value => value == null ? '—' : (value > 0 ? '+' : '') + value.toFixed(1) + '%';
const factor = value => value.toFixed(2) + '×';

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function addOptions(select, values) {
  for (const value of [...new Set(values)].sort()) {
    const option = element('option', value);
    option.value = value;
    select.append(option);
  }
}

function metric(label, value) {
  const cell = element('div', null, 'metric');
  cell.append(element('span', label), element('strong', value));
  return cell;
}

function showDetail(row) {
  const panel = byId('detail');
  panel.replaceChildren();
  panel.parentElement.classList.toggle('detail-open', expanded && Boolean(row));
  if (!row) {
    panel.append(element('p', 'Select a matching protocol to inspect it.'));
    return;
  }
  const header = element('div', null, 'detail-head');
  const toggle = element('button', expanded ? '← Back to board' : 'Expand detail');
  toggle.addEventListener('click', () => {
    expanded = !expanded;
    showDetail(row);
    panel.querySelector('button').focus();
  });
  header.append(element('div', 'GLOBAL RANK ' + String(row.rank).padStart(2, '0') + '  /  ' + row.cohort.toUpperCase(), 'eyebrow'), toggle);
  panel.append(
    header,
    element('h2', row.name),
    element('p', [row.category, row.chains.join(' · ')].filter(Boolean).join(' / '), 'networks')
  );
  const valuation = element('div', null, 'valuation');
  valuation.append(metric('Implied value', money(row.implied_value_usd)),
    metric(row.cohort === 'Recorded token' ? 'Recorded market cap' : 'Tracking age',
      row.cohort === 'Recorded token' ? money(row.mcap_usd) : row.age_days == null ? 'Unknown' : row.age_days + ' days'));
  const factors = element('div', null, 'factors');
  factors.append(metric('Peer multiple', factor(row.multiple)), metric('Momentum', factor(row.momentum)),
    metric('Maturity', factor(row.maturity)));
  panel.append(valuation, factors, element('p', row.peer_count + ' category peers · global median stabilizes small samples', 'fine'));
  if (expanded) {
    const evidence = element('div', null, 'evidence');
    evidence.append(metric('Snapshot TVL', money(row.tvl_usd)), metric('TVL change · 7D', change(row.change_7d)),
      metric('First tracked', row.listed_at ?? 'Unreported'));
    panel.append(evidence);
  }
  panel.append(element('h3', row.cohort === 'Recorded token' ? 'Existing-token activity' : 'Farm plan'));
  const plan = element('ol', null, 'plan');
  for (const step of row.farm_steps) plan.append(element('li', step));
  panel.append(plan);
}

function compareRows(a, b) {
  if (sort.value === 'name') return a.name.localeCompare(b.name) || a.rank - b.rank;
  const field = { value: 'implied_value_usd', tvl: 'tvl_usd', change: 'change_7d', age: 'age_days' }[sort.value];
  return (b[field] ?? -Infinity) - (a[field] ?? -Infinity) || a.rank - b.rank;
}

function render() {
  const query = search.value.trim().toLowerCase();
  const matches = board.rows.filter(row => (cohort === 'All' || row.cohort === cohort) &&
    (!category.value || (row.category ?? 'Uncategorized') === category.value) &&
    (!network.value || row.chains.includes(network.value)) &&
    (row.name.toLowerCase().includes(query) || row.slug.includes(query))).sort(compareRows);
  const pages = Math.max(1, Math.ceil(matches.length / pageSize));
  page = Math.min(page, pages - 1);
  const visible = matches.slice(page * pageSize, (page + 1) * pageSize);
  if (!visible.some(row => row.slug === selected)) selected = visible[0]?.slug;
  const body = byId('rows');
  body.replaceChildren();
  for (const row of visible) {
    const line = element('tr');
    const active = row.slug === selected;
    line.classList.toggle('active', active);
    const identity = element('td');
    const button = element('button', row.name, 'protocol');
    button.setAttribute('aria-pressed', String(active));
    button.addEventListener('click', () => {
      selected = row.slug;
      render();
      body.querySelector('[aria-pressed="true"]')?.focus();
    });
    identity.append(button, element('small', (row.category ?? 'Uncategorized') + ' · ' + (row.chains[0] ?? 'Network unreported')));
    const delta = row.change_7d ?? 0;
    const value = element('td', money(row.implied_value_usd), 'value');
    const track = element('progress');
    track.max = matches[0].implied_value_usd;
    track.value = Math.min(track.max, row.implied_value_usd);
    track.setAttribute('aria-hidden', 'true');
    if (sort.value === 'value') value.append(track);
    line.append(element('td', String(row.rank).padStart(2, '0'), 'rank'), identity,
      element('td', money(row.tvl_usd)), element('td', change(row.change_7d), delta > 0 ? 'up' : delta < 0 ? 'down' : ''), value);
    body.append(line);
  }
  const notes = {
    Watchlist: 'Sealed watchlist · DefiLlama records no token · TVL floor ' + money(board.floor_usd),
    Expansion: 'Outside the watchlist · No token recorded · Verify parent products and existing tokens',
    'Recorded token': 'Token recorded · Market cap available · TVL at or above ' + money(board.floor_usd),
    All: 'All ranked cohorts · Rank reflects modeled value'
  };
  byId('cohort-note').textContent = notes[cohort];
  for (const button of byId('cohorts').querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.cohort === cohort));
  }
  byId('count').textContent = matches.length + (matches.length === 1 ? ' result' : ' results');
  byId('empty').hidden = matches.length > 0;
  byId('page').textContent = (page + 1) + ' / ' + pages;
  byId('previous').disabled = page === 0;
  byId('next').disabled = page + 1 === pages;
  showDetail(visible.find(row => row.slug === selected));
}

if (!board) {
  byId('detail').textContent = 'Build the entry to load snapshot data.';
} else {
  byId('snapshot').textContent = 'DEFILLAMA SNAPSHOT  /  ' + board.as_of;
  byId('summary').append(metric('Watchlist', board.rows.filter(row => row.cohort === 'Watchlist').length),
    metric('Expansion', board.rows.filter(row => row.cohort === 'Expansion').length),
    metric('Ranked protocols', board.rows.length));
  addOptions(category, board.rows.map(row => row.category ?? 'Uncategorized'));
  addOptions(network, board.rows.flatMap(row => row.chains));
  for (const select of [category, network]) {
    const value = params.get(select.id);
    if (Array.from(select.options).some(option => option.value === value)) select.value = value;
  }
  byId('cohorts').addEventListener('click', event => {
    const button = event.target.closest('button[data-cohort]');
    if (!button) return;
    cohort = button.dataset.cohort;
    page = 0;
    render();
  });
  for (const control of [search, category, network, sort]) {
    control.addEventListener(control === search ? 'input' : 'change', () => { page = 0; render(); });
  }
  byId('reset').addEventListener('click', () => {
    search.value = category.value = network.value = '';
    sort.value = 'value';
    page = 0;
    render();
  });
  byId('previous').addEventListener('click', () => { page--; render(); });
  byId('next').addEventListener('click', () => { page++; render(); });
  if (selected) {
    const index = board.rows.filter(row => cohort === 'All' || row.cohort === cohort)
      .filter(row => (!network.value || row.chains.includes(network.value)) &&
        (!category.value || (row.category ?? 'Uncategorized') === category.value))
      .findIndex(row => row.slug === selected);
    page = index < 0 ? 0 : Math.floor(index / pageSize);
  }
  render();
}
