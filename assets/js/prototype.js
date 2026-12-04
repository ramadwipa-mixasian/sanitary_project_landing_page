const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#main-nav');
const compactNav = window.matchMedia('(max-width: 60em)');

function setMenuOpen(open) {
  nav.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
}

menuToggle.addEventListener('click', () => {
  setMenuOpen(!nav.classList.contains('is-open'));
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('is-open')) {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

document.addEventListener('click', event => {
  if (!nav.classList.contains('is-open')) return;
  if (menuToggle.contains(event.target)) return;
  if (!nav.contains(event.target) || event.target.closest('a[href]')) setMenuOpen(false);
});

compactNav.addEventListener('change', () => setMenuOpen(false));
window.addEventListener('pageshow', event => {
  if (event.persisted) setMenuOpen(false);
});

const catalogue = document.querySelector('#catalogue');
if (catalogue) {
  const cards = Array.from(catalogue.children);
  const filters = [...document.querySelectorAll('[data-filter]')];
  const sort = document.querySelector('#sort');
  const search = document.querySelector('#search');
  const query = document.querySelector('#product-query');
  const resultCount = document.querySelector('.product-count');
  const requested = new URLSearchParams(window.location.search).get('category');
  let category = filters.some(button => button.dataset.filter === requested)
    ? requested
    : 'All products';

  function updateCatalogue() {
    const term = query.value.trim().toLowerCase();
    const sorted = [...cards];
    if (sort.value !== 'featured') {
      const direction = sort.value === 'price-asc' ? 1 : -1;
      sorted.sort((a, b) => direction * (Number(a.dataset.price) - Number(b.dataset.price)));
    }

    let count = 0;
    for (const card of sorted) {
      card.hidden = (category !== 'All products' && card.dataset.category !== category)
        || !card.textContent.toLowerCase().includes(term);
      if (!card.hidden) count += 1;
      catalogue.append(card);
    }
    resultCount.textContent = count === 1 ? '1 product' : `${count} products`;
    filters.forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.filter === category));
    });
  }

  function showSearch() {
    if (window.location.hash !== '#search') return;
    search.hidden = false;
    query.focus();
  }

  filters.forEach(button => button.addEventListener('click', () => {
    category = button.dataset.filter;
    updateCatalogue();
  }));
  sort.addEventListener('change', updateCatalogue);
  query.addEventListener('input', updateCatalogue);
  search.addEventListener('submit', event => event.preventDefault());
  window.addEventListener('hashchange', showSearch);
  showSearch();
  updateCatalogue();
}

const storageKey = 'hc-prototype-cart';
const dialog = document.querySelector('.cart-dialog');
const cartItems = dialog.querySelector('.cart-items');
const total = dialog.querySelector('.cart-total');
const badge = document.querySelector('.cart-count');
const toast = document.querySelector('.toast');
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
let items = [];
let toastTimer;

try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (Array.isArray(saved)) items = saved.filter(item => typeof item.name === 'string'
    && Number.isFinite(item.price) && Number.isInteger(item.qty) && item.qty > 0);
} catch {
  // The current page can still use the cart when storage is unavailable.
}

function renderCart() {
  cartItems.replaceChildren();
  badge.textContent = items.reduce((sum, item) => sum + item.qty, 0);
  total.hidden = !items.length;
  if (!items.length) cartItems.textContent = 'Your cart is empty.';
  for (const item of items) {
    const row = document.createElement('div');
    row.className = 'cart-row';
    const name = document.createElement('span');
    name.textContent = `${item.name} × ${item.qty}`;
    const price = document.createElement('span');
    price.textContent = currency.format(item.price * item.qty);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', `Remove ${item.name} from cart`);
    remove.addEventListener('click', () => {
      items = items.filter(entry => entry !== item);
      saveCart();
      dialog.querySelector('button').focus();
    });
    row.append(name, price, remove);
    cartItems.append(row);
  }
  total.textContent = `Subtotal ${currency.format(items.reduce((sum, item) => sum + item.price * item.qty, 0))}`;
}

function saveCart() {
  try { localStorage.setItem(storageKey, JSON.stringify(items)); } catch { /* use page memory */ }
  renderCart();
}

document.querySelector('.cart-button').addEventListener('click', () => dialog.showModal());
document.querySelectorAll('[data-cart-add]').forEach(button => button.addEventListener('click', () => {
  const name = button.dataset.cartAdd;
  const entry = items.find(item => item.name === name);
  if (entry) entry.qty += 1;
  else items.push({ name, price: Number(button.dataset.price), qty: 1 });
  saveCart();
  toast.textContent = `${name} added to cart.`;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2400);
}));
renderCart();

const contactForm = document.querySelector('#contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(contactForm);
    const subject = encodeURIComponent(String(data.get('subject')).trim());
    const message = encodeURIComponent(`Name: ${data.get('name')}\r\nEmail: ${data.get('email')}\r\n\r\n${data.get('message')}`);
    window.location.href = `mailto:care@hc.example?subject=${subject}&body=${message}`;
  });
}
