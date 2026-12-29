/* ==========================================================================
   HOMESMART PROPERTY CONSULTANT — Interactive Behavior
   ========================================================================== */

(function () {
  'use strict';

  const header = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const inquiryForm = document.getElementById('inquiry-form');
  const formSuccess = document.getElementById('form-success');
  const formSuccessSummary = document.getElementById('form-success-summary');
  const formSuccessWhatsapp = document.getElementById('form-success-whatsapp');
  const formResetBtn = document.getElementById('form-reset-btn');
  const serviceSelect = document.getElementById('service');
  const messageField = document.getElementById('message');
  const fullNameInput = document.getElementById('fullName');
  const yearEl = document.getElementById('copyright-year');

  // Keep copyright year current
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Sticky header elevation on scroll
  function handleHeaderScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  }
  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll();

  // Mobile navigation drawer
  function setDrawerOpen(isOpen) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    mobileDrawer.hidden = !isOpen;
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', function () {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!expanded);
    });

    mobileDrawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setDrawerOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') setDrawerOpen(false);
    });
  }

  // Highlight active navigation link based on visible section
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav__link');

  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    const navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const activeId = entry.target.getAttribute('id');
          navLinks.forEach(function (link) {
            const matches = link.getAttribute('href') === '#' + activeId;
            link.classList.toggle('is-active', matches);
          });
        });
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );
    sections.forEach(function (section) {
      navObserver.observe(section);
    });
  }

  // Pre-select service & smoothly scroll to contact form
  function goToInquiryForm(serviceValue, noteText) {
    if (formSuccess && !formSuccess.hidden && inquiryForm) {
      formSuccess.hidden = true;
      inquiryForm.hidden = false;
    }

    if (serviceSelect && serviceValue) {
      serviceSelect.value = serviceValue;
      clearFieldError(serviceSelect);
    }

    if (messageField && noteText) {
      messageField.value = noteText;
    }

    const contactSection = document.getElementById('contact');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    window.setTimeout(function () {
      if (fullNameInput) fullNameInput.focus({ preventScroll: true });
    }, 550);
  }

  document.querySelectorAll('[data-select-service]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const selected = btn.getAttribute('data-select-service') || '';
      goToInquiryForm(
        selected,
        selected ? 'I would like to enquire about ' + selected + ' services in Hyderabad.' : ''
      );
    });
  });

  document.querySelectorAll('[data-enquire-category]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const category = btn.getAttribute('data-enquire-category') || '';
      const note = btn.getAttribute('data-enquire-note') || '';
      goToInquiryForm(category, note);
    });
  });

  document.querySelectorAll('[data-focus-form]').forEach(function (link) {
    link.addEventListener('click', function () {
      window.setTimeout(function () {
        if (fullNameInput) fullNameInput.focus({ preventScroll: true });
      }, 600);
    });
  });

  // Form validation helpers
  function setFieldError(field, message) {
    if (!field) return;
    field.classList.add('is-invalid');
    const errorEl = document.getElementById('error-' + field.id);
    if (errorEl) errorEl.textContent = message;
  }

  function clearFieldError(field) {
    if (!field) return;
    field.classList.remove('is-invalid');
    const errorEl = document.getElementById('error-' + field.id);
    if (errorEl) errorEl.textContent = '';
  }

  // Inquiry form submission
  if (inquiryForm && formSuccess) {
    const phoneInput = document.getElementById('phone');
    const emailInput = document.getElementById('email');

    [fullNameInput, phoneInput, emailInput, serviceSelect].forEach(function (field) {
      if (!field) return;
      field.addEventListener('input', function () {
        clearFieldError(field);
      });
      field.addEventListener('change', function () {
        clearFieldError(field);
      });
    });

    inquiryForm.addEventListener('submit', function (event) {
      event.preventDefault();

      const nameVal = (fullNameInput && fullNameInput.value.trim()) || '';
      const phoneVal = (phoneInput && phoneInput.value.trim()) || '';
      const emailVal = (emailInput && emailInput.value.trim()) || '';
      const serviceVal = (serviceSelect && serviceSelect.value.trim()) || '';
      const messageVal = (messageField && messageField.value.trim()) || '';

      let isValid = true;
      let firstInvalid = null;

      if (nameVal.length < 2) {
        setFieldError(fullNameInput, 'Please enter your full name.');
        isValid = false;
        firstInvalid = firstInvalid || fullNameInput;
      }

      const digitsOnly = phoneVal.replace(/\D/g, '');
      if (digitsOnly.length < 10) {
        setFieldError(phoneInput, 'Please enter a valid 10-digit phone number.');
        isValid = false;
        firstInvalid = firstInvalid || phoneInput;
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(emailVal)) {
        setFieldError(emailInput, 'Please enter a valid email address.');
        isValid = false;
        firstInvalid = firstInvalid || emailInput;
      }

      if (!serviceVal) {
        setFieldError(serviceSelect, 'Please select a service needed.');
        isValid = false;
        firstInvalid = firstInvalid || serviceSelect;
      }

      if (!isValid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // Show polite confirmation state
      inquiryForm.hidden = true;
      formSuccess.hidden = false;

      if (formSuccessSummary) {
        formSuccessSummary.textContent =
          'We received your inquiry for "' +
          serviceVal +
          '" from ' +
          nameVal +
          ' (' +
          phoneVal +
          '). Mahesh Aerwa will reach out during office hours (09:00 AM – 06:00 PM).';
      }

      if (formSuccessWhatsapp) {
        const waText = encodeURIComponent(
          'Hello HomeSmart Property Consultant,\nName: ' +
            nameVal +
            '\nPhone: ' +
            phoneVal +
            '\nEmail: ' +
            emailVal +
            '\nService Needed: ' +
            serviceVal +
            (messageVal ? '\nMessage: ' + messageVal : '')
        );
        formSuccessWhatsapp.setAttribute('href', 'https://wa.me/satyasrirealtors?text=' + waText);
      }

      formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    if (formResetBtn) {
      formResetBtn.addEventListener('click', function () {
        inquiryForm.reset();
        formSuccess.hidden = true;
        inquiryForm.hidden = false;
        if (fullNameInput) fullNameInput.focus();
      });
    }
  }

  // Gentle scroll-reveal animation (progressive enhancement)
  const revealEls = document.querySelectorAll('.reveal');
  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if ('IntersectionObserver' in window && !prefersReduced && revealEls.length) {
    const viewportH = window.innerHeight || document.documentElement.clientHeight;
    revealEls.forEach(function (el) {
      const rect = el.getBoundingClientRect();
      if (rect.top > viewportH * 0.92) {
        el.classList.add('is-pending');
      }
    });

    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.remove('is-pending');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealEls.forEach(function (el) {
      if (el.classList.contains('is-pending')) {
        revealObserver.observe(el);
      }
    });
  }
})();
