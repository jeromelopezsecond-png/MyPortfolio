
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  function initNav() {
    const nav = $('#nav');
    const bar = $('.progress');
    const burger = $('.burger');
    const menu = $('#menu');

    const onScroll = () => {
      nav.classList.toggle('solid', window.scrollY > 40);

      const max = document.documentElement.scrollHeight - window.innerHeight;

      bar.style.transform =
        'scaleX(' + (max > 0 ? window.scrollY / max : 0) + ')';
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const setMenu = (open) => {
      burger.setAttribute('aria-expanded', open);
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');

      menu.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    };

    burger.addEventListener('click', () => {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });

    $$('a', menu).forEach((a) => {
      a.addEventListener('click', () => setMenu(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setMenu(false);
      }
    });

    window.matchMedia('(min-width:901px)').addEventListener('change', () => {
      setMenu(false);
    });
  }

  function initActiveLinks() {
    const links = $$('.menu a');

    const sections = links
      .map((link) => $(link.getAttribute('href')))
      .filter(Boolean);

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          links.forEach((link) => {
            link.classList.toggle(
              'active',
              link.getAttribute('href') === '#' + entry.target.id
            );
          });
        });
      },
      {
        rootMargin: '-45% 0px -50% 0px'
      }
    );

    sections.forEach((section) => io.observe(section));
  }

  function initReveal() {
    const items = $$('.reveal');

    if (!('IntersectionObserver' in window)) {
      items.forEach((item) => item.classList.add('in'));
      return;
    }

    const io = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12
      }
    );

    items.forEach((el, i) => {
      el.style.transitionDelay = (i % 3) * 90 + 'ms';
      io.observe(el);
    });
  }

  function initForm() {
    const form = $('#contact-form');
    const status = $('.status', form);
    const button = $('.btn', form);
    const buttonText = button.textContent;

    const setStatus = (text, color) => {
      status.textContent = text;
      status.style.color = color;
    };

    const ERROR = '#c9776a';

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      let ok = true;

      $$('input, textarea', form).forEach((el) => {
        const bad = !el.value.trim() || !el.checkValidity();

        el.setAttribute('aria-invalid', bad);

        if (bad) {
          ok = false;
        }
      });

      if (!ok) {
        setStatus('Fill in every field with a valid email address.', ERROR);
        return;
      }

      setStatus('', '');
      button.textContent = 'Sending...';
      button.disabled = true;

      try {
        const response = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' }
        });

        if (response.ok) {
          setStatus('Thanks! Your message has been sent.', 'var(--gold)');
          form.reset();
        } else {
          const data = await response.json().catch(() => ({}));

          setStatus(
            Array.isArray(data.errors) && data.errors.length
              ? data.errors.map((error) => error.message).join(', ')
              : 'Oops! There was a problem submitting your form.',
            ERROR
          );
        }
      } catch (error) {
        setStatus('Oops! There was a problem connecting to the server.', ERROR);
      } finally {
        button.textContent = buttonText;
        button.disabled = false;
      }
    });
  }

  function initFooter() {
    $('#year').textContent = new Date().getFullYear();

    $('.top').addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  function initExternalLinks() {
    $$('a[href^="http"]').forEach((a) => {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    });
  }

  initNav();
  initExternalLinks();
  initActiveLinks();
  initReveal();
  initForm();
  initFooter();

})();
