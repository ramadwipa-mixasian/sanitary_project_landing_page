const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#main-nav');
const compactNav = window.matchMedia('(max-width: 60em)');
const activeNavLabel = nav.querySelector('a[aria-current="page"] .nav-label');
const reducedNavMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let navUnderlineMotion;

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

if (activeNavLabel?.animate && window.KeyframeEffect && 'pseudoElement' in KeyframeEffect.prototype) {
  nav.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    const label = link?.querySelector('.nav-label');
    if (!label || event.defaultPrevented || event.button !== 0 ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    if (label === activeNavLabel || compactNav.matches || reducedNavMotion.matches) {
      navUnderlineMotion?.cancel();
      navUnderlineMotion = null;
      return;
    }

    const currentBounds = activeNavLabel.getBoundingClientRect();
    const targetBounds = label.getBoundingClientRect();
    const { left, right, backgroundColor } = getComputedStyle(activeNavLabel, '::after');
    const targetAccent = getComputedStyle(label).getPropertyValue('--nav-accent').trim();

    navUnderlineMotion?.cancel();
    const motion = activeNavLabel.animate([
      { left, right, backgroundColor },
      {
        left: `${targetBounds.left - currentBounds.left}px`,
        right: `${currentBounds.right - targetBounds.right}px`,
        backgroundColor: targetAccent,
      },
    ], { pseudoElement: '::after', duration: 220, easing: 'ease-in-out', fill: 'forwards' });
    navUnderlineMotion = motion;

    // Each menu link loads a new document, so finish the slide before leaving.
    event.preventDefault();
    motion.onfinish = () => {
      if (navUnderlineMotion === motion) window.location.assign(link.href);
    };
  });
}

compactNav.addEventListener('change', () => setMenuOpen(false));
window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  setMenuOpen(false);
  navUnderlineMotion?.cancel();
  navUnderlineMotion = null;
});

const imageHover = window.matchMedia('(hover: hover)');
let hoveredImageCard = null;
let imagePointer;

function setImageCardHover(card) {
  if (hoveredImageCard === card) return;
  hoveredImageCard?.classList.remove('is-image-hovered');
  hoveredImageCard = card;
  hoveredImageCard?.classList.add('is-image-hovered');
}

function updateImageCardHover(target, { x, y }) {
  const card = target?.closest('.image-card');
  if (card) {
    setImageCardHover(card);
    return;
  }
  if (!hoveredImageCard) return;

  // Keep the card hovered as its lower edge lifts away from the pointer.
  const { left, right, bottom } = hoveredImageCard.getBoundingClientRect();
  const transform = getComputedStyle(hoveredImageCard).transform;
  const lift = transform === 'none' ? 0 : -new DOMMatrixReadOnly(transform).m42;
  if (x < left || x > right || y < bottom || y > bottom + lift) setImageCardHover(null);
}

document.addEventListener('pointermove', event => {
  if (!imageHover.matches || event.pointerType === 'touch') return;
  imagePointer = { x: event.clientX, y: event.clientY };
  updateImageCardHover(event.target, imagePointer);
});

window.addEventListener('scroll', () => {
  if (hoveredImageCard) updateImageCardHover(document.elementFromPoint(imagePointer.x, imagePointer.y), imagePointer);
}, { passive: true });
document.documentElement.addEventListener('pointerleave', () => setImageCardHover(null));
imageHover.addEventListener('change', () => setImageCardHover(null));

let pressedControl = null;

function clearControlPress() {
  pressedControl?.element.classList.remove('is-pressed');
  pressedControl = null;
}

document.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  const element = event.target.closest('.button, .add-button, .text-link, .filters button');
  if (!element) return;
  clearControlPress();
  pressedControl = { element, pointerId: event.pointerId };
  element.classList.add('is-pressed');
});

function releaseControlPointer(event) {
  if (pressedControl?.pointerId === event.pointerId) clearControlPress();
}

document.addEventListener('pointerup', releaseControlPointer);
document.addEventListener('pointercancel', releaseControlPointer);
document.documentElement.addEventListener('pointerleave', clearControlPress);
window.addEventListener('blur', clearControlPress);

function enhanceCatalogueSort(select) {
  const control = select.closest('.sort');
  const trigger = control.querySelector('.sort-toggle');
  const label = trigger.querySelector('.sort-value');
  const menu = control.querySelector('.sort-options');
  const header = document.querySelector('.site-header');

  const options = Array.from(select.options, source => {
    const option = document.createElement('button');
    option.type = 'button';
    option.className = 'sort-option';
    option.tabIndex = -1;
    option.setAttribute('role', 'option');
    option.textContent = source.textContent;
    option.addEventListener('click', () => {
      select.value = source.value;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      closeMenu(true);
    });
    return option;
  });
  menu.replaceChildren(...options);

  function syncSelection() {
    label.textContent = select.selectedOptions[0]?.textContent ?? '';
    options.forEach((option, index) => option.setAttribute('aria-selected', String(index === select.selectedIndex)));
  }

  function positionMenu() {
    if (menu.hidden) return;
    const gap = parseFloat(getComputedStyle(control).getPropertyValue('--sort-menu-gap'));
    const { top, bottom } = trigger.getBoundingClientRect();
    const above = top - header.getBoundingClientRect().bottom - gap;
    const below = window.innerHeight - bottom - gap;
    const opensAbove = menu.scrollHeight + 2 > below && above > below;
    control.classList.toggle('sort-opens-up', opensAbove);
    menu.style.maxHeight = `${Math.max(0, opensAbove ? above : below)}px`;
  }

  function openMenu() {
    menu.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    positionMenu();
    (options[select.selectedIndex] ?? options[0]).focus();
  }

  function closeMenu(restoreFocus = false) {
    if (restoreFocus) trigger.focus({ preventScroll: true });
    menu.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
  }

  trigger.addEventListener('click', () => {
    if (menu.hidden) openMenu();
    else closeMenu();
  });

  control.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden) {
      event.preventDefault();
      closeMenu(true);
      return;
    }
    if (event.target === trigger) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        openMenu();
      }
      return;
    }

    const current = options.indexOf(event.target);
    if (current < 0) return;
    const destinations = {
      ArrowDown: Math.min(current + 1, options.length - 1),
      ArrowUp: Math.max(current - 1, 0),
      Home: 0,
      End: options.length - 1,
    };
    const destination = destinations[event.key];
    if (typeof destination !== 'number') return;
    event.preventDefault();
    options[destination].focus();
  });

  control.addEventListener('focusout', event => {
    if (!menu.hidden && !control.contains(event.relatedTarget)) closeMenu();
  });
  document.addEventListener('click', event => {
    if (!menu.hidden && !control.contains(event.target)) closeMenu();
  });
  window.addEventListener('resize', positionMenu);

  // The native select provides the choices and remains the source of the sort order.
  select.addEventListener('change', syncSelection);
  syncSelection();
  select.closest('label').hidden = true;
  trigger.hidden = false;
}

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
  enhanceCatalogueSort(sort);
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
