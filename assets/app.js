const grid = document.querySelector('#site-grid');
const filtersEl = document.querySelector('#filters');
const searchEl = document.querySelector('#search');
const emptyEl = document.querySelector('#empty');
const resultText = document.querySelector('#result-text');
let sites = [];
let activeCategory = '全部';

function renderFilters() {
  const categories = ['全部', ...new Set(sites.map(site => site.category))];
  filtersEl.replaceChildren(...categories.map(category => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'filter';
    button.textContent = category;
    button.setAttribute('aria-pressed', String(category === activeCategory));
    button.addEventListener('click', () => {
      activeCategory = category;
      renderFilters();
      renderSites();
    });
    return button;
  }));
}

function renderSites() {
  const keyword = searchEl.value.trim().toLowerCase();
  const visible = sites.filter(site => {
    const inCategory = activeCategory === '全部' || site.category === activeCategory;
    const haystack = `${site.title} ${site.description} ${site.category} ${(site.tags || []).join(' ')}`.toLowerCase();
    return inCategory && haystack.includes(keyword);
  });

  grid.replaceChildren(...visible.map(site => {
    const row = document.createElement('a');
    row.className = 'site-row';
    row.href = site.path;

    const date = document.createElement('time');
    date.dateTime = site.date;
    date.textContent = site.date;

    const body = document.createElement('div');
    body.className = 'body';
    const title = document.createElement('h3');
    title.textContent = site.title;
    const description = document.createElement('p');
    description.textContent = site.description;
    body.append(title, description);

    const category = document.createElement('span');
    category.className = 'category';
    category.textContent = site.category;

    const arrow = document.createElement('span');
    arrow.className = 'arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '→';

    row.append(date, body, category, arrow);
    return row;
  }));

  emptyEl.hidden = visible.length > 0;
  resultText.textContent = `共 ${visible.length} 个`;
}

async function loadSites() {
  try {
    const response = await fetch('data/sites.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    sites = await response.json();
    sites.sort((a, b) => b.date.localeCompare(a.date));
    document.querySelector('#site-count').textContent = sites.length;
    document.querySelector('#category-count').textContent = new Set(sites.map(site => site.category)).size;
    renderFilters();
    renderSites();
  } catch (error) {
    resultText.textContent = '目录加载失败，请刷新页面重试。';
    console.error(error);
  }
}

searchEl.addEventListener('input', renderSites);
loadSites();
