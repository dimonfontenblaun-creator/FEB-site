import { portfolio, portfolioMetrics } from './demo-data.js';

const decimal = (value, digits = 2) => new Intl.NumberFormat('ru-RU', { maximumFractionDigits: digits }).format(value);
const signed = value => `${value > 0 ? '+' : ''}${decimal(value)}%`;

export function chartSvg(points, requestedWidth = 960) {
  const width = Math.max(300, requestedWidth);
  const height = width < 600 ? 285 : 330;
  const left = 46, right = 18, top = 25, bottom = 38;
  const normalized = points.map(point => ({ ...point, fund: (point.value / points[0].value - 1) * 100, index: (point.benchmark / points[0].benchmark - 1) * 100 }));
  const values = normalized.flatMap(point => [point.fund, point.index]);
  const low = Math.min(0, Math.floor(Math.min(...values) / 2) * 2);
  const high = Math.max(2, Math.ceil(Math.max(...values) / 2) * 2);
  const x = i => left + i / (points.length - 1) * (width - left - right);
  const y = value => top + (high - value) / (high - low) * (height - top - bottom);
  const line = key => normalized.map((point, i) => `${i ? 'L' : 'M'}${x(i).toFixed(2)},${y(point[key]).toFixed(2)}`).join(' ');
  const area = `${line('fund')} L${x(points.length - 1)},${y(0)} L${x(0)},${y(0)} Z`;
  const grid = Array.from({ length: 5 }, (_, i) => {
    const value = low + (high - low) * i / 4;
    return `<line x1="${left}" x2="${width - right}" y1="${y(value)}" y2="${y(value)}" stroke="#d5cfc4" stroke-width="1"/><text x="${left - 10}" y="${y(value) + 4}" text-anchor="end">${decimal(value, 1)}%</text>`;
  }).join('');
  const step = Math.ceil((points.length - 1) / (width < 500 ? 3 : 5));
  const dates = points.map((point, i) => i % step === 0 || i === points.length - 1 ? `<text x="${x(i)}" y="${height - 10}" text-anchor="${i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'}">${point.date}</text>` : '').join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="chart-title chart-desc"><title id="chart-title">Изменение демонстрационного портфеля и условной линии сравнения</title><desc id="chart-desc">Период с ${points[0].date} по ${points.at(-1).date} 2026 года. Значения нормированы к началу выбранного периода. Точные значения доступны в таблице под графиком.</desc><defs><linearGradient id="portfolio-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b1e2d" stop-opacity=".14"/><stop offset="1" stop-color="#5b1e2d" stop-opacity=".01"/></linearGradient></defs><g fill="#625c55" font-family="Inter,Arial,sans-serif" font-size="11">${grid}${dates}</g><path d="${area}" fill="url(#portfolio-area)"/><path d="${line('index')}" fill="none" stroke="#94836b" stroke-width="2" stroke-dasharray="6 6"/><path d="${line('fund')}" fill="none" stroke="#5b1e2d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${x(points.length - 1)}" cy="${y(normalized.at(-1).fund)}" r="4.5" fill="#5b1e2d" stroke="#f7f5ef" stroke-width="2"/></svg>`;
}

export function tableRows(points) {
  return points.map(point => `<tr><th scope="row">${point.date}.2026</th><td>${decimal(point.value, 0)}</td><td>${decimal(point.benchmark, 0)}</td></tr>`).join('');
}

function initializePortfolio() {
  const panel = document.querySelector('[data-portfolio]');
  if (!panel) return;
  const chart = panel.querySelector('[data-chart]');
  let selected = 'all';
  function update(announce = false) {
    const points = selected === 'all' ? portfolio.points : portfolio.points.slice(-(Number(selected) + 1));
    const metrics = portfolioMetrics(points);
    chart.innerHTML = chartSvg(points, chart.clientWidth || 960);
    panel.querySelector('[data-metric="value"]').textContent = decimal(metrics.value, 0);
    panel.querySelector('[data-metric="returnPct"]').textContent = signed(metrics.returnPct);
    panel.querySelector('[data-metric="drawdownPct"]').textContent = signed(metrics.drawdownPct);
    panel.querySelector('[data-metric="volatilityPct"]').textContent = `${decimal(metrics.volatilityPct)}%`;
    panel.querySelector('[data-benchmark]').textContent = signed(metrics.benchmarkPct);
    panel.querySelector('[data-range]').textContent = `${points[0].date} — ${points.at(-1).date}.2026`;
    panel.querySelector('[data-table-rows]').innerHTML = tableRows(points);
    panel.querySelectorAll('[data-period]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.period === selected)));
    if (announce) panel.querySelector('[data-chart-status]').textContent = `Показан период ${points[0].date} — ${points.at(-1).date}.2026. Доходность портфеля ${signed(metrics.returnPct)}, условной линии сравнения ${signed(metrics.benchmarkPct)}.`;
  }
  panel.querySelectorAll('[data-period]').forEach(button => button.addEventListener('click', () => { selected = button.dataset.period;update(true); }));
  const observer = new ResizeObserver(() => update());
  observer.observe(chart);
  panel.querySelector('[data-period-controls]').hidden = false;
  update();
}

function initializeResearch() {
  const library = document.querySelector('[data-research-library]');
  if (!library) return;
  const entries = [...library.querySelectorAll('[data-category]')];
  const controls = library.querySelector('[data-research-controls]');
  controls.hidden = false;
  const search = library.querySelector('[data-research-search]');
  let selected = 'all';
  if (search) search.hidden = false;
  function filter() {
    const query = search?.querySelector('input').value.trim().toLocaleLowerCase('ru') || '';
    let visible = 0;
    entries.forEach(entry => {
      entry.hidden = (selected !== 'all' && entry.dataset.category !== selected) || !entry.textContent.toLocaleLowerCase('ru').includes(query);
      if (!entry.hidden) visible++;
    });
    controls.querySelectorAll('[data-filter]').forEach(item => item.setAttribute('aria-pressed', String(item.dataset.filter === selected)));
    library.querySelector('[data-filter-status]').textContent = `Материалов в подборке: ${visible}.`;
    const empty = library.querySelector('[data-research-empty]');
    if (empty) empty.hidden = visible > 0;
  }
  controls.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => { selected = button.dataset.filter;filter(); }));
  search?.querySelector('input').addEventListener('input', filter);
}

if (typeof document !== 'undefined') {
  initializePortfolio();
  initializeResearch();
}
