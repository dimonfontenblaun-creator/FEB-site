import { portfolio, researchArticles } from './demo-data.js';

const number = (value, digits = 0) => new Intl.NumberFormat('ru-RU', { maximumFractionDigits: digits }).format(value);
const currency = value => `${number(value, 2)} у. е.`;
function readLocal(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function saveLocal(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value));return true; } catch { return false; }
}
function downloadCsv(name, rows) {
  const text = '\ufeff' + rows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(';')).join('\r\n');
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');link.href = url;link.download = name;link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function initializeAccount() {
  const panel = document.querySelector('[data-demo-account]');
  if (!panel) return;
  const key = 'feb-account-flows-v1';
  const baseline = [{ date: '07.09.2026', amount: 100000 }, { date: '12.10.2026', amount: 10000 }, { date: '09.11.2026', amount: -4000 }];
  const raw = readLocal(key, []);
  const entries = [];
  let free = 6000;
  if (Array.isArray(raw)) for (const item of raw.slice(0, 100)) {
    if (!item || !Number.isFinite(item.amount) || !item.amount || Math.abs(item.amount) > 1000000 || typeof item.date !== 'string' || item.date.length > 40 || free + item.amount < 0) continue;
    const amount = Math.round(item.amount * 100) / 100;
    if (!amount) continue;
    entries.push({ date: item.date, amount });free = Math.round((free + amount) * 100) / 100;
  }
  const form = panel.querySelector('form');
  const status = panel.querySelector('[data-account-status]');
  let filter = 'all';
  function render() {
    const all = [...baseline, ...entries];
    const deposits = Math.round(all.reduce((sum, item) => sum + Math.max(0, item.amount), 0) * 100) / 100;
    const withdrawals = Math.round(-all.reduce((sum, item) => sum + Math.min(0, item.amount), 0) * 100) / 100;
    free = Math.round((deposits - withdrawals - portfolio.baseCapital) * 100) / 100;
    panel.querySelector('[data-account-total]').textContent = currency(portfolio.points.at(-1).value + free);
    panel.querySelector('[data-account-free]').textContent = currency(free);
    panel.querySelector('[data-account-deposits]').textContent = currency(deposits);
    panel.querySelector('[data-account-withdrawals]').textContent = currency(withdrawals);
    const body = panel.querySelector('[data-cash-rows]');body.replaceChildren();
    all.filter(item => filter === 'all' || (filter === 'deposit' ? item.amount > 0 : item.amount < 0)).slice().reverse().forEach(item => {
      const row = document.createElement('tr');
      [item.date, item.amount > 0 ? 'Пополнение' : 'Вывод', `${item.amount > 0 ? '+' : '−'}${currency(Math.abs(item.amount))}`].forEach(value => {
        const cell = document.createElement('td');cell.textContent = value;row.append(cell);
      });body.append(row);
    });
    panel.querySelectorAll('[data-cash-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.cashFilter === filter)));
  }
  form.hidden = false;
  panel.querySelector('[data-cash-actions]').hidden = false;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const amount = Math.round(Number(form.elements.amount.value) * 100) / 100;
    const signed = form.elements.operation.value === 'deposit' ? amount : -amount;
    if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000) { status.textContent = 'Укажите сумму от 0,01 до 1 000 000 у. е.';return; }
    if (free + signed < 0) { status.textContent = `Для вывода доступно ${currency(free)}. Средства модельного портфеля здесь не продаются.`;return; }
    if (entries.length >= 100) { status.textContent = 'В демоверсии можно добавить до 100 операций.';return; }
    entries.push({ date: new Intl.DateTimeFormat('ru-RU').format(new Date()), amount: signed });
    const saved = saveLocal(key, entries);filter = 'all';render();form.reset();
    status.textContent = saved ? 'Демооперация добавлена и сохранена в этом браузере.' : 'Демооперация добавлена на время этой сессии: браузер не разрешил сохранение.';
  });
  panel.querySelectorAll('[data-cash-filter]').forEach(button => button.addEventListener('click', () => { filter = button.dataset.cashFilter;render();status.textContent = `Показаны операции: ${button.textContent.toLowerCase()}.`; }));
  panel.querySelector('[data-export-cash]').addEventListener('click', () => downloadCsv('FEB-demo-account.csv', [['Дата', 'Движение, у. е.'], ...[...baseline, ...entries].map(item => [item.date, item.amount])]));
  render();
}

function initializeComments() {
  document.querySelectorAll('[data-comments]').forEach(panel => {
    const key = 'feb-comments-v1-' + panel.dataset.comments;
    const raw = readLocal(key, []);
    const entries = Array.isArray(raw) ? raw.filter(item => item && typeof item.text === 'string' && item.text.length <= 1000 && typeof item.date === 'string').slice(0, 50) : [];
    const list = panel.querySelector('[data-local-comments]');
    const form = panel.querySelector('form');
    const status = panel.querySelector('[role="status"]');
    function render() {
      list.replaceChildren();
      for (const item of entries) {
        const article = document.createElement('article');article.className = 'workspace-comment';
        const meta = document.createElement('p');meta.className = 'comment-author';meta.textContent = `Вы · ${item.date} · локально`;
        const text = document.createElement('p');text.textContent = item.text;article.append(meta, text);list.append(article);
      }
    }
    form.hidden = false;render();
    form.addEventListener('submit', event => {
      event.preventDefault();
      const text = form.elements.comment.value.trim();
      if (!text) { status.textContent = 'Напишите комментарий перед добавлением.';form.elements.comment.focus();return; }
      if (entries.length >= 50) { status.textContent = 'В демоверсии доступно до 50 комментариев к одному решению.';return; }
      entries.push({ text: text.slice(0, 1000), date: new Intl.DateTimeFormat('ru-RU').format(new Date()) });
      const saved = saveLocal(key, entries);render();form.reset();
      status.textContent = saved ? 'Комментарий сохранён в этом браузере. Другие посетители его не видят.' : 'Комментарий добавлен на время сессии: сохранение в браузере недоступно.';
    });
  });
}

function initializeEconomicsLab() {
  const lab = document.querySelector('[data-economics-lab]');
  if (!lab) return;
  const form = lab.querySelector('form');form.hidden = false;
  let rows = [];
  function render() {
    const inflation = Number(form.elements.inflation.value), income = Number(form.elements.income.value);
    const basket = 110 * (1 + inflation / 100), salary = 100 + income;
    const purchasing = (salary / basket - 1) * 100;
    lab.querySelector('[data-inflation-value]').textContent = `${inflation}%`;
    lab.querySelector('[data-income-value]').textContent = `${income}%`;
    lab.querySelector('[data-basket-result]').textContent = number(basket, 2);
    lab.querySelector('[data-income-result]').textContent = number(salary, 2);
    lab.querySelector('[data-purchasing-result]').textContent = `${purchasing > 0 ? '+' : ''}${number(purchasing, 2)}%`;
    lab.querySelector('[data-lab-explanation]').textContent = `${purchasing >= 0 ? 'Доход позволяет купить больше' : 'Доход позволяет купить меньше'} прежней корзины: ${number(Math.abs(purchasing), 2)}% ${purchasing >= 0 ? 'сверх' : 'ниже'} исходного уровня. Сравниваем доход с ценой той же корзины.`;
    lab.querySelector('[data-basket-bar]').style.height = `${basket / 140 * 100}%`;
    lab.querySelector('[data-income-bar]').style.height = `${salary / 140 * 100}%`;
    rows = [['Базовый период', 100, 100], ['Второй период', 110, ''], ['Третий период', basket.toFixed(2), salary.toFixed(2)]];
  }
  form.addEventListener('input', render);
  form.addEventListener('reset', () => setTimeout(render, 0));
  lab.querySelector('[data-export-economics]').addEventListener('click', () => downloadCsv('FEB-basket-model.csv', [['Период', 'Корзина', 'Доход'], ...rows]));
  render();
}

function initializeBusinessLab() {
  const lab = document.querySelector('[data-business-lab]');
  if (!lab) return;
  const form = lab.querySelector('form');form.hidden = false;
  function render() {
    const fields = ['price', 'variable', 'fixed', 'orders'];
    if (fields.some(name => form.elements[name].value === '' || !form.elements[name].validity.valid)) {
      lab.querySelector('[data-business-explanation]').textContent = 'Заполните все четыре поля неотрицательными числами в указанных пределах.';
      ['margin', 'breakeven', 'profit'].forEach(name => { lab.querySelector(`[data-business-${name}]`).textContent = '—'; });return;
    }
    const [price, variable, fixed, orders] = fields.map(name => Number(form.elements[name].value));
    const margin = price - variable, profit = margin * orders - fixed;
    lab.querySelector('[data-business-margin]').textContent = `${number(margin, 2)} ₽`;
    lab.querySelector('[data-business-breakeven]').textContent = fixed === 0 ? '0 заказов' : margin > 0 ? `${number(Math.ceil(fixed / margin))} заказов` : 'Не достигается';
    lab.querySelector('[data-business-profit]').textContent = `${number(profit, 2)} ₽`;
    lab.querySelector('[data-business-explanation]').textContent = margin <= 0 ? 'Каждый заказ не покрывает переменные расходы. Увеличение объёма не решит эту проблему: нужно менять цену или затраты.' : `Каждый заказ даёт ${number(margin, 2)} ₽ на покрытие постоянных затрат. При ${number(orders)} заказах ${profit >= 0 ? 'остаётся' : 'не хватает'} ${number(Math.abs(profit), 2)} ₽.`;
  }
  form.addEventListener('input', render);form.addEventListener('reset', () => setTimeout(render, 0));render();
  const checklist = document.querySelector('[data-pilot-checklist]');
  if (checklist) {
    const key = 'feb-rebook-pilot-v1';
    const stored = readLocal(key, []);
    const inputs = [...checklist.querySelectorAll('input')];
    inputs.forEach((input, i) => { input.checked = Array.isArray(stored) && stored[i] === true; });
    const update = () => { checklist.querySelector('output').textContent = `${inputs.filter(input => input.checked).length} из ${inputs.length} шагов отмечено`; };
    checklist.addEventListener('change', () => { const saved = saveLocal(key, inputs.map(input => input.checked));update();checklist.querySelector('[role="status"]').textContent = saved ? 'Сохранено в этом браузере.' : 'Изменения доступны только в этой сессии.'; });
    checklist.hidden = false;update();
  }
}

initializeAccount();initializeComments();initializeEconomicsLab();initializeBusinessLab();
document.querySelectorAll('[data-export-research]').forEach(button => {
  const article = researchArticles.find(item => item.id === button.dataset.exportResearch);
  if (!article) return;
  button.hidden = false;
  button.addEventListener('click', () => downloadCsv(`FEB-${article.id}.csv`, [['Показатель', 'Условное значение'], ...article.data.map(item => [item.label, item.value])]));
});
const sceneHost = document.querySelector('[data-department-scene]');
if (sceneHost) import('./department-scenes.js').then(({ createDepartmentScene }) => createDepartmentScene(sceneHost)).catch(() => { sceneHost.dataset.renderMode = 'illustration'; });
