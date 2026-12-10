const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#main-nav');
const compactNav = window.matchMedia('(max-width: 60em)');
const activeNavLabel = nav.querySelector('a[aria-current="page"] .nav-label');
const reducedNavMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let navUnderlineMotion;

const mobileMenu = document.createElement('dialog');
mobileMenu.id = 'mobile-menu';
mobileMenu.className = 'mobile-menu';
mobileMenu.setAttribute('aria-label', 'Main menu');
mobileMenu.innerHTML = `
  <div class="mobile-menu-header">
    <button class="menu-close" type="button" autofocus>
      <span>Close</span>
      <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round">
        <path d="M6 6l12 12M18 6L6 18"/>
      </svg>
    </button>
  </div>`;
nav.after(mobileMenu);
menuToggle.setAttribute('aria-controls', mobileMenu.id);
menuToggle.setAttribute('aria-haspopup', 'dialog');
menuToggle.setAttribute('aria-label', 'Open menu');

function finishClosingMobileMenu() {
  if (!mobileMenu.open) return;
  mobileMenu.classList.remove('is-open');
  mobileMenu.close();
  document.documentElement.classList.remove('mobile-menu-open');
  menuToggle.setAttribute('aria-expanded', 'false');
  if (compactNav.matches) menuToggle.focus({ preventScroll: true });
}

function closeMobileMenu() {
  if (!mobileMenu.classList.contains('is-open')) return;
  mobileMenu.classList.remove('is-open');
  const transitions = mobileMenu.getAnimations().map(animation => animation.finished);
  Promise.allSettled(transitions).then(() => {
    if (!mobileMenu.classList.contains('is-open')) finishClosingMobileMenu();
  });
}

function updateNavLayout() {
  if (compactNav.matches) {
    mobileMenu.append(nav);
  } else {
    finishClosingMobileMenu();
    mobileMenu.before(nav);
  }
}

menuToggle.addEventListener('click', () => {
  if (!compactNav.matches || mobileMenu.open) return;
  document.documentElement.classList.add('mobile-menu-open');
  mobileMenu.showModal();
  mobileMenu.scrollTop = 0;
  menuToggle.setAttribute('aria-expanded', 'true');

  // Apply the offscreen position before starting the opening transition.
  mobileMenu.getBoundingClientRect();
  mobileMenu.classList.add('is-open');
});

mobileMenu.addEventListener('cancel', event => {
  event.preventDefault();
  closeMobileMenu();
});

mobileMenu.addEventListener('click', event => {
  const tappedBackdrop = event.target === mobileMenu &&
    event.clientX < mobileMenu.getBoundingClientRect().left;
  if (tappedBackdrop || event.target.closest('.menu-close, nav a[href]')) closeMobileMenu();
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

compactNav.addEventListener('change', updateNavLayout);
updateNavLayout();
window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  finishClosingMobileMenu();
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
  const element = event.target.closest('.button, .text-link, .filters button');
  if (!element || element.getAttribute('aria-disabled') === 'true') return;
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

function setupCardCarousel(carousel) {
  const track = carousel.querySelector('.card-carousel-track');
  const slides = [...track.children];
  const dotGroup = carousel.querySelector('.card-carousel-dots');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeIndex = 0;
  let rotationTimer;
  let slideMotion;

  const dots = slides.map((slide, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'card-carousel-dot';
    dot.setAttribute('aria-label', `Show ${slide.querySelector('h3').textContent.trim()}`);
    dot.setAttribute('aria-controls', track.id);
    dot.addEventListener('click', () => {
      showSlide(index);
      restartRotation();
    });
    return dot;
  });
  dotGroup.replaceChildren(...dots);

  function syncSlides() {
    const visibleCount = parseInt(getComputedStyle(carousel).getPropertyValue('--card-carousel-visible'), 10);
    [...track.children].forEach((slide, index) => {
      const visible = index < visibleCount;
      slide.inert = !visible;
      slide.setAttribute('aria-hidden', String(!visible));
    });
    dots.forEach((dot, index) => {
      if (index === activeIndex) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  }

  function showSlide(index) {
    slideMotion?.cancel();
    slideMotion = null;
    if (track.contains(hoveredImageCard)) setImageCardHover(null);
    activeIndex = index;
    // Rotate the original cards so each advance reveals one new card on the right.
    track.append(...slides.slice(index), ...slides.slice(0, index));
    syncSlides();
  }

  function advanceSlide() {
    if (track.contains(document.activeElement) || document.querySelector('dialog[open]')) return;

    const next = (activeIndex + 1) % slides.length;
    if (!track.animate) {
      showSlide(next);
      return;
    }

    const [first, second] = track.children;
    const distance = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    const motion = track.animate([
      { transform: 'translateX(0)' },
      { transform: `translateX(${-distance}px)` },
    ], { duration: 400, easing: 'ease-in-out', fill: 'forwards' });
    slideMotion = motion;
    motion.onfinish = () => {
      if (slideMotion === motion) showSlide(next);
    };
  }

  function restartRotation() {
    window.clearInterval(rotationTimer);
    if (!reducedMotion.matches && !document.hidden) rotationTimer = window.setInterval(advanceSlide, 4000);
  }

  track.addEventListener('focusin', () => {
    slideMotion?.cancel();
    slideMotion = null;
  });
  document.addEventListener('visibilitychange', restartRotation);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) slideMotion?.finish();
    restartRotation();
  });
  window.addEventListener('resize', () => {
    slideMotion?.finish();
    syncSlides();
  });

  carousel.classList.add('is-ready');
  dotGroup.hidden = false;
  showSlide(0);
  restartRotation();
}

document.querySelectorAll('[data-category-carousel], [data-favourites-carousel]').forEach(setupCardCarousel);

const whatsappNumber = '';

function setWhatsAppInquiry(link, message) {
  if (whatsappNumber) {
    link.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
  } else {
    link.removeAttribute('href');
    link.setAttribute('role', 'link');
    link.setAttribute('aria-disabled', 'true');
  }
}

document.querySelectorAll('a[data-whatsapp]').forEach(link => {
  const name = link.closest('.image-card').querySelector('h3').textContent.trim();
  const message = `Hello H&C, I'd like more information about ${name}.`;
  setWhatsAppInquiry(link, message);
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label', `Ask on WhatsApp about ${name}`);
  link.hidden = false;
});

const productIconPaths = {
  bed: 'M3 20V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14M3 12h18M3 17h18M6 12V8h5v4m2 0V8h5v4',
  cloth: 'M5 3h14a2 2 0 0 1 2 2v16H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm-2 12h18M3 18h18M7 3v12',
  hanger: 'M10 7a2 2 0 1 1 3 1.7l-1 1V12m0 0 9 5a1.5 1.5 0 0 1-.7 2.8H3.7A1.5 1.5 0 0 1 3 17l9-5Z',
  layers: 'm12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5',
  frame: 'M4 4h16v16H4zM8 8h8v8H8z',
  rose: 'M12 15c-5-1-7-3-7-6 0-2 2-4 4-3 1-3 5-3 6 0 2-1 4 1 4 3 0 3-2 5-7 6Zm0 0v6m0-3c-2-2-4-2-6-2 1 3 3 4 6 4m0-7c3-2 4-4 3-7',
  stripes: 'M5 4v16m5-16v16m5-16v16m5-16v16',
  ruler: 'm4 16 12-12 4 4L8 20zm4-4 2 2m2-6 2 2m2-6 2 2',
  cotton: 'M12 21v-4m0 2c-5 0-9-3-9-7 0-2 2-4 4-3 0-3 2-5 5-5s5 2 5 5c2-1 4 1 4 3 0 4-4 7-9 7Zm0-2c-2-3-5-5-8-5m8 5c2-3 5-5 8-5',
  shirt: 'm8 4-5 3 2 5 3-1v9h8v-9l3 1 2-5-5-3c-1 3-7 3-8 0Z',
  umbrella: 'M3 11a9 9 0 0 1 18 0H3Zm9 0v7a2 2 0 0 0 4 0',
  palette: 'M12 3a9 9 0 0 0 0 18h2a2 2 0 0 0 1-3.7 1 1 0 0 1 .5-1.9H17a4 4 0 0 0 4-4c0-4.6-4-8.4-9-8.4ZM7 11h.1m2-4h.1m5 0h.1m3 4h.1',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 4v5l3 2'
};
const productColorSamples = {
  red: '#b33538', green: '#29784f', brown: '#82573f', blue: '#305586', white: '#fff',
  'light brown': '#c09b75', 'dark brown': '#5d3c2c', orange: '#d5732d', yellow: '#e1b03b',
  'assorted colors': 'linear-gradient(120deg, #b33538, #d5732d, #e1b03b, #29784f, #305586)'
};
const productCategoryIcons = { 'Room Linen': 'bed', 'F&B / Table Linen': 'cloth', 'Towel Linen': 'layers', 'Other Accessories': 'hanger' };

function productDetailIcon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'product-detail-icon');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  path.setAttribute('d', productIconPaths[name]);
  svg.append(path);
  return svg;
}

function productCriterionIcon(name, value) {
  if (['Stripe color', 'Color', 'Base color', 'Type and color'].includes(name)) {
    const givenColor = name === 'Type and color' ? value.match(/\(([^)]+)\)$/)?.[1] : value;
    const colors = givenColor?.toLowerCase().split(' / ').map(color => productColorSamples[color]);
    if (!colors?.every(Boolean)) return productDetailIcon('palette');
    const swatch = document.createElement('span');
    swatch.className = 'product-color-swatch';
    swatch.setAttribute('aria-hidden', 'true');
    const paint = colors.length === 2 ? 'linear-gradient(135deg, ' + colors[0] + ' 50%, ' + colors[1] + ' 50%)' : colors[0];
    swatch.style.setProperty('--product-swatch', paint);
    if (name === 'Stripe color') swatch.classList.add('product-color-swatch-striped');
    return swatch;
  }
  if (name === 'Design') {
    const designIcons = { 'Square-frame': 'frame', Rose: 'rose', 'Rose and dove': 'rose', Striped: 'stripes' };
    return productDetailIcon(designIcons[value] || 'cloth');
  }
  if (name === 'Material' && /cotton/i.test(value)) return productDetailIcon('cotton');
  if (name === 'Type') return productDetailIcon(/inches/i.test(value) ? 'umbrella' : 'shirt');
  const icons = { Size: 'ruler', Availability: 'clock', Material: 'cloth' };
  return productDetailIcon(icons[name] || 'layers');
}

const productPopupDescriptions = new Map([
  ['Service / Kitchen / Glass Cloth', 'Service cloths labeled by work area.'],
  ['Table Cloth', 'Pairs with coordinating napkins from the H&C range.'],
  ['Napkin', 'Available in bright colors and a range of shapes.'],
  ['Place Mat', 'For dining table settings.'],
  ['Table Skirting', 'Covers the sides of a dining or service table.'],
  ['Table Moulton', 'An underlay for tablecloths.'],
  ['Chair Cover', ''],
  ['Umbrella', ''],
  ['Hanger', ''],
  ['Mattress Protector', ''],
  ['Pillow', ''],
  ['Blanket', ''],
  ['Decorative Pillow', ''],
  ['Bed Skirt', 'Covers the base of the bed.'],
  ['Bed Sheets', ''],
  ['Pillow Cases', ''],
  ['Duvet Cover', ''],
  ['Duvet Insert', ''],
  ['Bath Robe', ''],
  ['Pool Towel', ''],
  ['Bath Towel', 'Both towel types are available in the same sizes.'],
  ['Bath Mat', ''],
  ['Hand Towel', ''],
  ['Face Towel', ''],
  ['Oshibory', 'A guest towel that can be served warm or chilled. Other sizes and colors are available on request.'],
  ['Premium Cotton Bath Towel', 'A soft towel for drying off after a bath or shower.'],
  ['Striped Pool Towel', 'For pool days and weekends away.'],
  ['Classic Terry Bathrobe', ''],
  ['Plush Cotton Bath Mat', 'A mat for stepping out of the bath or shower.'],
  ['Woven Guest Slippers', ''],
  ['Hotel Cotton Pillow', 'For everyday or guest beds.']
]);

function setupProductDetails(main) {
  const dialog = document.createElement('dialog');
  dialog.id = 'product-details';
  dialog.className = 'product-dialog';
  dialog.setAttribute('aria-labelledby', 'product-dialog-title');
  dialog.innerHTML = `
    <form class="product-dialog-header" method="dialog">
      <button class="product-dialog-close" type="submit" aria-label="Close" autofocus>
        <span>Close</span>
        <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>
      </button>
    </form>
    <div class="product-dialog-content">
      <div class="product-dialog-preview">
        <div class="product-dialog-media"><img alt=""></div>
      </div>
      <div class="product-dialog-config">
        <p class="eyebrow product-dialog-category">
          <span></span>
        </p>
        <div class="product-dialog-intro">
          <h2 id="product-dialog-title"></h2>
          <p class="product-dialog-description" id="product-dialog-description"></p>
        </div>
        <dl class="product-specs" hidden></dl>
        <div class="product-options"></div>
        <div class="product-quantity">
          <span id="product-quantity-label">Quantity</span>
          <div class="quantity-stepper" role="group" aria-labelledby="product-quantity-label">
            <button type="button" data-change-quantity="-1" aria-label="Decrease quantity" disabled>−</button>
            <output aria-live="polite">1</output>
            <button type="button" data-change-quantity="1" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <a class="button outline whatsapp-link" target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
      </div>
    </div>`;
  main.append(dialog);

  const photo = dialog.querySelector('.product-dialog-media img');
  const category = dialog.querySelector('.product-dialog-category');
  const categoryLabel = category.querySelector('span');
  const title = dialog.querySelector('h2');
  const description = dialog.querySelector('.product-dialog-description');
  const specs = dialog.querySelector('.product-specs');
  const options = dialog.querySelector('.product-options');
  const amount = dialog.querySelector('output');
  const decrease = dialog.querySelector('[data-change-quantity="-1"]');
  const inquiry = dialog.querySelector('.whatsapp-link');
  let trigger;
  let quantity;

  function showSpecifications(attributes) {
    specs.replaceChildren();
    options.replaceChildren();
    for (const [name, value] of Object.entries(attributes)) {
      if (!Array.isArray(value)) {
        const term = document.createElement('dt');
        const detail = document.createElement('dd');
        term.append(productCriterionIcon(name, value), name);
        detail.textContent = value;
        specs.append(term, detail);
        continue;
      }

      const group = document.createElement('fieldset');
      const legend = document.createElement('legend');
      const choices = document.createElement('div');
      legend.textContent = name;
      group.dataset.option = name;
      choices.className = 'product-option-list';
      choices.dataset.count = value.length;
      value.forEach((choice, index) => {
        const label = document.createElement('label');
        const radio = document.createElement('input');
        const text = document.createElement('span');
        radio.type = 'radio';
        radio.name = name;
        radio.value = choice;
        radio.checked = index === 0;
        text.className = 'product-option';
        const bedSize = name === 'Size' && choice.match(/^(.+) \((Single|Double|Queen|King)\)$/);
        const blend = name === 'Material' && choice.match(/^(\d+%|\d+\/\d+) (.+)$/);
        if (bedSize || blend) {
          const copy = document.createElement('span');
          const detail = document.createElement('small');
          copy.className = 'product-option-copy';
          copy.textContent = bedSize ? bedSize[2] : blend[1];
          detail.textContent = bedSize ? bedSize[1] : blend[2];
          copy.append(detail);
          text.append(copy);
          if (bedSize) text.dataset.bedSize = bedSize[2];
        } else {
          if (name === 'Design' && ['Plain', 'Jacquard', 'Dobby'].includes(choice)) {
            text.dataset.design = choice;
          } else {
            text.append(productCriterionIcon(name, choice));
          }
          const labelText = document.createElement('span');
          labelText.textContent = choice;
          text.append(labelText);
        }
        label.append(radio, text);
        choices.append(label);
      });
      group.append(legend, choices);
      options.append(group);
    }
    specs.hidden = !specs.childElementCount;
  }

  function updateInquiry() {
    amount.value = quantity;
    decrease.disabled = quantity === 1;
    const selections = Array.from(options.querySelectorAll('input:checked'), option =>
      `${option.name.toLowerCase()} ${option.value}`);
    const summary = [...selections, `quantity ${quantity}`].join(', ');
    const message = `Hello H&C, I'd like more information about ${title.textContent}. ${summary[0].toUpperCase()}${summary.slice(1)}.`;
    setWhatsAppInquiry(inquiry, message);
  }

  main.addEventListener('click', event => {
    const button = event.target.closest('.product-open');
    if (!button) return;
    trigger = button;
    const card = button.closest('.product');
    const image = card.querySelector('.product-photo img');
    categoryLabel.textContent = card.dataset.category;
    category.replaceChildren(productDetailIcon(productCategoryIcons[card.dataset.category] || 'layers'), categoryLabel);
    photo.src = image.currentSrc || image.src;
    photo.alt = image.alt;
    const name = button.textContent.trim();
    title.textContent = name;
    description.textContent = productPopupDescriptions.get(name) ?? card.querySelector('.product-detail').textContent.trim();
    description.hidden = !description.textContent;
    if (description.hidden) dialog.removeAttribute('aria-describedby');
    else dialog.setAttribute('aria-describedby', description.id);
    showSpecifications(JSON.parse(card.dataset.specs));
    quantity = 1;
    updateInquiry();
    dialog.showModal();
    dialog.scrollTop = 0;
  });

  options.addEventListener('change', updateInquiry);
  dialog.addEventListener('click', event => {
    const step = event.target.closest('[data-change-quantity]');
    if (!step || step.disabled) return;
    quantity += Number(step.dataset.changeQuantity);
    updateInquiry();
  });
  dialog.addEventListener('close', () => trigger.focus({ preventScroll: true }));
}

const mainContent = document.querySelector('main');
if (mainContent.querySelector('.product-open')) setupProductDetails(mainContent);

const workshop = document.querySelector('[data-workshop-gallery]');
if (workshop) {
  const track = workshop.querySelector('.workshop-track');
  const previous = workshop.querySelector('[data-workshop-previous]');
  const next = workshop.querySelector('[data-workshop-next]');
  const viewAll = workshop.querySelector('[data-workshop-open]');
  const gallery = workshop.querySelector('.workshop-dialog');
  const fullGrid = gallery.querySelector('.workshop-full-grid');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function updateWorkshopControls() {
    previous.disabled = track.scrollLeft <= 1;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
  }

  function scrollWorkshop(direction) {
    const gap = parseFloat(getComputedStyle(track).columnGap);
    const step = track.firstElementChild.getBoundingClientRect().width + gap;
    track.scrollBy({ left: direction * step, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  }

  previous.addEventListener('click', () => scrollWorkshop(-1));
  next.addEventListener('click', () => scrollWorkshop(1));
  track.addEventListener('scroll', updateWorkshopControls, { passive: true });
  window.addEventListener('resize', updateWorkshopControls);
  viewAll.querySelector('span').textContent = `View all ${track.childElementCount} photos`;
  viewAll.addEventListener('click', () => {
    if (!fullGrid.childElementCount) {
      fullGrid.append(...Array.from(track.children, photo => photo.cloneNode(true)));
    }
    gallery.showModal();
    gallery.scrollTop = 0;
  });
  gallery.addEventListener('close', () => viewAll.focus({ preventScroll: true }));
  workshop.querySelector('.workshop-controls').hidden = false;
  viewAll.hidden = false;
  updateWorkshopControls();
}

const catalogue = document.querySelector('#catalogue');
const search = document.querySelector('#search');
const query = document.querySelector('#product-query');
const searchButton = search.querySelector('.search-toggle');
const searchParams = new URLSearchParams(window.location.search);

function setProductSearchOpen(open) {
  query.hidden = !open;
  searchButton.setAttribute('aria-expanded', String(open));
}

function openProductSearch() {
  setProductSearchOpen(true);
  query.focus({ preventScroll: true });
}

search.addEventListener('submit', event => {
  const term = query.value.trim();
  if (query.hidden || !term) {
    event.preventDefault();
    openProductSearch();
  } else if (catalogue) {
    event.preventDefault();
    query.blur();
    document.querySelector('#all-products').scrollIntoView();
  } else {
    query.value = term;
  }
});

search.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || query.hidden) return;
  event.preventDefault();
  setProductSearchOpen(false);
  searchButton.focus({ preventScroll: true });
});

function openSearchFromBookmark() {
  if (window.location.hash === '#search') setProductSearchOpen(true);
}

window.addEventListener('hashchange', openSearchFromBookmark);

if (catalogue) {
  const cards = Array.from(catalogue.children);
  const filters = [...document.querySelectorAll('[data-filter]')];
  const resultCount = document.querySelector('.product-count');
  const allProducts = 'All Products';
  const categoryAliases = new Map([
    ['Towels', 'Towel Linen'],
    ['Bathrobes', 'Towel Linen'],
    ['Bath linens', 'Towel Linen'],
    ['Bedding', 'Room Linen'],
  ]);
  const requested = searchParams.get('category');
  const initialCategory = categoryAliases.get(requested) ?? requested;
  let category = filters.some(button => button.dataset.filter === initialCategory)
    ? initialCategory
    : allProducts;

  function updateCatalogue() {
    const term = query.value.trim().toLowerCase();
    let count = 0;
    for (const card of cards) {
      card.hidden = (category !== allProducts && card.dataset.category !== category)
        || !card.textContent.toLowerCase().includes(term);
      if (!card.hidden) count += 1;
    }
    resultCount.textContent = count === 1 ? '1 product' : `${count} products`;
    filters.forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.filter === category));
    });
  }

  filters.forEach(button => button.addEventListener('click', () => {
    category = button.dataset.filter;
    updateCatalogue();
  }));
  query.value = searchParams.get('q') ?? '';
  if (query.value.trim()) setProductSearchOpen(true);
  query.addEventListener('input', updateCatalogue);
  updateCatalogue();
}
openSearchFromBookmark();

const contactForm = document.querySelector('#contact-form');
if (contactForm) {
  const headOfficeEmail = document.querySelector('#head-office-email').href;
  contactForm.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(contactForm);
    const subject = encodeURIComponent(String(data.get('subject')).trim());
    const message = encodeURIComponent(`Name: ${data.get('name')}\r\nEmail: ${data.get('email')}\r\n\r\n${data.get('message')}`);
    window.location.href = `${headOfficeEmail}?subject=${subject}&body=${message}`;
  });
}
