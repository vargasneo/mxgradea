const body = document.body;
const header = document.querySelector('[data-header]');
const navToggle = document.querySelector('[data-nav-toggle]');
const toast = document.querySelector('[data-toast]');
const form = document.querySelector('#member-form');
const loader = document.querySelector('[data-loader]');

body.classList.add('is-loading');

document.querySelector('#year').textContent = new Date().getFullYear();

const updateHeader = () => {
  header?.classList.toggle('is-scrolled', window.scrollY > 12);
};
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

const hideLoader = () => {
  loader?.classList.add('is-hidden');
  body.classList.remove('is-loading');
};
window.addEventListener('load', () => setTimeout(hideLoader, 1300));
setTimeout(hideLoader, 4200);

navToggle?.addEventListener('click', () => {
  const isOpen = body.classList.toggle('nav-open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', () => {
    body.classList.remove('nav-open');
    navToggle?.setAttribute('aria-expanded', 'false');
  });
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

form?.addEventListener('submit', (event) => {
  event.preventDefault();
  toast?.classList.add('is-visible');
  setTimeout(() => toast?.classList.remove('is-visible'), 3200);
  form.reset();
});

const sectorTabs = document.querySelectorAll('.sector-tab');
const sectorImage = document.querySelector('[data-sector-image]');
const sectorKicker = document.querySelector('[data-sector-kicker]');
const sectorTitle = document.querySelector('[data-sector-title]');
const sectorDescription = document.querySelector('[data-sector-description]');
const sectorTags = document.querySelector('[data-sector-tags]');
const sectorData = window.GRADEA_SECTORS || {};

let sectorRotateTimer = null;
const sectorKeys = Object.keys(sectorData);
let activeSectorIndex = Math.max(0, sectorKeys.indexOf('pizzerias'));

const restartSectorRotation = () => {
  clearInterval(sectorRotateTimer);
  if (sectorKeys.length < 2) return;
  sectorRotateTimer = setInterval(() => {
    activeSectorIndex = (activeSectorIndex + 1) % sectorKeys.length;
    updateSectorPanel(sectorKeys[activeSectorIndex], true);
  }, 5200);
};

const updateSectorPanel = (key, fromAuto = false) => {
  const sector = sectorData[key];
  if (!sector) return;

  activeSectorIndex = Math.max(0, sectorKeys.indexOf(key));
  sectorImage?.classList.add('is-switching');

  window.setTimeout(() => {
    if (sectorImage) {
      sectorImage.src = sector.image;
      sectorImage.alt = sector.imageAlt;
    }
    if (sectorKicker) sectorKicker.textContent = sector.kicker;
    if (sectorTitle) sectorTitle.textContent = sector.title;
    if (sectorDescription) sectorDescription.textContent = sector.description;
    if (sectorTags) {
      sectorTags.innerHTML = '';
      sector.tags.forEach((tag) => {
        const span = document.createElement('span');
        span.textContent = tag;
        sectorTags.appendChild(span);
      });
    }
    sectorImage?.classList.remove('is-switching');
  }, 120);

  sectorTabs.forEach((tab) => {
    const active = tab.dataset.sector === key;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
  });

  if (!fromAuto) restartSectorRotation();
};

sectorTabs.forEach((tab) => {
  tab.addEventListener('click', () => updateSectorPanel(tab.dataset.sector));
});
restartSectorRotation();

const catalogSearch = document.querySelector('#catalog-search');
const catalogSections = document.querySelectorAll('[data-catalog-section]');
const productCards = document.querySelectorAll('[data-product-card]');

const normalizeText = (value) => (value || '')
  .toString()
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .trim();

const filterCatalog = () => {
  const query = normalizeText(catalogSearch?.value);
  productCards.forEach((card) => {
    const haystack = normalizeText(`${card.dataset.name} ${card.dataset.category} ${card.dataset.tags} ${card.textContent}`);
    card.classList.toggle('is-hidden', query && !haystack.includes(query));
  });

  catalogSections.forEach((section) => {
    const visibleCards = section.querySelectorAll('[data-product-card]:not(.is-hidden)').length;
    section.classList.toggle('is-hidden', query && visibleCards === 0);
  });
};

catalogSearch?.addEventListener('input', filterCatalog);


document.addEventListener('click', (event) => {
  if (!body.classList.contains('nav-open')) return;
  const isInsideNav = event.target.closest('[data-nav]') || event.target.closest('[data-nav-toggle]');
  if (!isInsideNav) {
    body.classList.remove('nav-open');
    navToggle?.setAttribute('aria-expanded', 'false');
  }
});
