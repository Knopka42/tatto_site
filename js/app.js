'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initMastersCarousel();
  initPortfolioFilter();
  initModals();
  initBookingForm();
  initMapToggle();
});

const initMobileMenu = () => {
  const burgerBtn = document.querySelector('.header__burger');
  const nav = document.querySelector('.nav');

  if (!burgerBtn || !nav) return;

  const toggleMenu = (forceClose = false) => {
    const isExpanded = burgerBtn.getAttribute('aria-expanded') === 'true';
    const nextState = forceClose ? false : !isExpanded;

    burgerBtn.setAttribute('aria-expanded', String(nextState));
    nav.classList.toggle('hidden', !nextState);
    nav.classList.toggle('block', nextState);
  };

  burgerBtn.addEventListener('click', () => toggleMenu());
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) toggleMenu(true);
  });
};

const initMastersCarousel = () => {
  const track = document.querySelector('#masters-track');
  const viewport = track ? track.parentElement : null;
  const slides = track ? Array.from(track.children) : [];
  const prevBtn = document.querySelector('#master-prev-btn');
  const nextBtn = document.querySelector('#master-next-btn');
  const dots = Array.from(document.querySelectorAll('.master-dot'));

  if (!track || !slides.length) return;

  let activeIndex = 0;

  track.style.display = 'flex';
  track.style.gap = '0';
  track.style.transition = 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)';
  track.style.willChange = 'transform';

  slides.forEach((slide) => {
    slide.style.flex = '0 0 100%';
    slide.style.width = '100%';
    slide.style.minWidth = '100%';
    slide.style.boxSizing = 'border-box';
  });

  const renderSlide = (index) => {
    activeIndex = (index + slides.length) % slides.length;
    track.style.transform = `translate3d(-${activeIndex * 100}%, 0, 0)`;

    if (viewport) {
      viewport.scrollLeft = 0;
    }

    dots.forEach((dot, i) => {
      const isActive = i === activeIndex;
      dot.setAttribute('aria-selected', String(isActive));
      dot.classList.toggle('scale-125', isActive);
      dot.classList.toggle('bg-accent', isActive);
      dot.classList.toggle('bg-white/30', !isActive);
      dot.classList.toggle('hover:bg-white/55', !isActive);
      dot.style.transform = isActive ? 'scale(1.25)' : 'scale(1)';
      dot.style.backgroundColor = isActive ? '#bd1b1b' : 'rgba(255, 255, 255, 0.3)';
    });
  };

  renderSlide(0);

  prevBtn?.addEventListener('click', () => renderSlide(activeIndex - 1));
  nextBtn?.addEventListener('click', () => renderSlide(activeIndex + 1));

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const index = Number(dot.dataset.masterIndex);
      if (!Number.isNaN(index)) renderSlide(index);
    });
  });
};

const initPortfolioFilter = () => {
  const filtersGroups = document.querySelectorAll('.portfolio__filters');

  filtersGroups.forEach((filtersContainer) => {
    const scope = filtersContainer.closest('[data-master-slide]') || document;
    const items = scope.querySelectorAll('.portfolio-item');

    if (!items.length) return;

    filtersContainer.addEventListener('click', (event) => {
      const button = event.target.closest('.filter-btn');
      if (!button) return;

      filtersContainer.querySelectorAll('.filter-btn').forEach((btn) => {
        btn.classList.remove('filter-btn--active', 'bg-accent', 'border-accent');
        btn.classList.add('bg-surface', 'border-white/15');
      });

      button.classList.add('filter-btn--active', 'bg-accent', 'border-accent');
      button.classList.remove('bg-surface', 'border-white/15');

      const selectedCategory = button.dataset.filter;
      items.forEach((item) => {
        item.hidden = !(selectedCategory === 'all' || item.dataset.category === selectedCategory);
      });
    });
  });
};

const initModals = () => {
  const lightboxModal = document.querySelector('#lightbox-modal');
  const lightboxImg = document.querySelector('#lightbox-img');

  document.addEventListener('click', (event) => {
    const openBtn = event.target.closest('[data-open-modal]');
    if (openBtn) {
      const modal = document.getElementById(openBtn.dataset.openModal);
      if (modal && typeof modal.showModal === 'function') modal.showModal();
      return;
    }

    const lightboxTrigger = event.target.closest('[data-lightbox]');
    if (lightboxTrigger && lightboxModal && lightboxImg) {
      const img = lightboxTrigger.querySelector('img');
      lightboxImg.src = lightboxTrigger.dataset.lightbox;
      lightboxImg.alt = img ? img.alt : 'Фото татуировки';
      lightboxModal.showModal();
      return;
    }

    const closeBtn = event.target.closest('[data-close-modal]');
    if (closeBtn) {
      const parentModal = closeBtn.closest('dialog');
      if (parentModal) parentModal.close();
      return;
    }

    if (event.target.tagName === 'DIALOG') event.target.close();
  });
};

const initBookingForm = () => {
  const form = document.querySelector('#booking-form');
  const statusEl = document.querySelector('#last-booking-status');
  const modal = document.querySelector('#booking-modal');
  const STORAGE_KEY = 'varb_tattoo_last_booking';

  const renderSavedBooking = () => {
    if (!statusEl) return;
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && saved.name) {
        statusEl.textContent = `Последняя заявка: ${saved.name} (${saved.size}) — отправлена ${saved.date}`;
      }
    } catch (error) {
      console.error('Ошибка чтения localStorage:', error);
    }
  };

  renderSavedBooking();
  if (!form) return;

  const setFieldError = (input, errorId, message) => {
    const errorEl = document.getElementById(errorId);
    input.classList.toggle('border-accent-hover', Boolean(message));
    input.classList.toggle('border-white/20', !message);
    if (errorEl) errorEl.textContent = message;
  };

  const validateForm = () => {
    const { name, contact, idea } = form.elements;
    let isValid = true;

    if (name.value.trim().length < 2) {
      setFieldError(name, 'error-name', 'Введите имя (минимум 2 символа).');
      isValid = false;
    } else {
      setFieldError(name, 'error-name', '');
    }

    if (contact.value.trim().length < 5) {
      setFieldError(contact, 'error-contact', 'Укажите телефон или ник в Telegram.');
      isValid = false;
    } else {
      setFieldError(contact, 'error-contact', '');
    }

    if (idea.value.trim().length < 5) {
      setFieldError(idea, 'error-idea', 'Кратко опишите идею или место нанесения.');
      isValid = false;
    } else {
      setFieldError(idea, 'error-idea', '');
    }

    return isValid;
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validateForm()) return;

    const bookingData = {
      name: form.elements.name.value.trim(),
      contact: form.elements.contact.value.trim(),
      size: form.elements.size.value,
      date: new Date().toLocaleDateString('ru-RU')
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookingData));
    } catch (error) {
      console.error('Ошибка сохранения в localStorage:', error);
    }

    renderSavedBooking();
    form.reset();
    if (modal) modal.close();
  });
};

const initMapToggle = () => {
  const toggleBtn = document.querySelector('#map-toggle-btn');
  const mapWrap = document.querySelector('#studio-map');

  if (!toggleBtn || !mapWrap) return;

  const labelEl = toggleBtn.querySelector('.map-widget__label');
  const iframe = mapWrap.querySelector('iframe');

  toggleBtn.addEventListener('click', () => {
    const nextState = toggleBtn.getAttribute('aria-expanded') !== 'true';
    toggleBtn.setAttribute('aria-expanded', String(nextState));
    mapWrap.hidden = !nextState;

    if (labelEl) labelEl.textContent = nextState ? 'Скрыть карту (Парнас)' : 'Показать карту (Парнас)';
    if (nextState && iframe && !iframe.src) iframe.src = iframe.dataset.src;
  });
};