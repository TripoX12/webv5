import { base44 } from "./base44-client.js";

const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
const navLinks = document.querySelectorAll('.main-nav a');
const revealItems = document.querySelectorAll('[data-reveal]');
const heroBoard = document.querySelector('.hero-board');
const interactiveCards = document.querySelectorAll('.offer-cards article, .use-cases article, .testimonial-stack blockquote, .framework-steps article');
const loginBtn = document.querySelector('#login-btn');
const logoutBtn = document.querySelector('#logout-btn');
const panelBtn = document.querySelector('#panel-btn');

const form = document.querySelector('#contact-form');
const status = document.querySelector('#form-status');

const fieldMessages = {
  nombre: 'Introduzca su nombre completo (mínimo 3 caracteres).',
  email: 'Introduzca un email corporativo válido.',
  empresa: 'Indique el nombre de su empresa.',
  equipo: 'Seleccione una opción de tamaño de equipo.',
  mensaje: 'Describa su contexto con al menos 20 caracteres.',
};

const setStatus = (message, state = '') => {
  if (!status) return;
  status.textContent = message;
  status.className = state;
};

const markField = (field, invalid) => {
  field.setAttribute('aria-invalid', String(invalid));
  const feedback = field.parentElement?.querySelector('.field-error');
  if (!feedback) return;
  feedback.textContent = invalid ? fieldMessages[field.name] ?? 'Campo no válido.' : '';
};

const validateField = (field) => {
  const invalid = !field.checkValidity();
  markField(field, invalid);
  return !invalid;
};

const updateAuthUI = async () => {
  try {
    const isAuth = await base44.auth.isAuthenticated();

    if (!isAuth) {
      loginBtn?.classList.remove('hidden');
      logoutBtn?.classList.add('hidden');
      panelBtn?.classList.add('hidden');
      return;
    }

    const user = await base44.auth.me();
    console.log('Usuario actual:', user);

    loginBtn?.classList.add('hidden');
    logoutBtn?.classList.remove('hidden');
    panelBtn?.classList.remove('hidden');
  } catch (error) {
    console.error('Error comprobando sesión:', error);

    loginBtn?.classList.remove('hidden');
    logoutBtn?.classList.add('hidden');
    panelBtn?.classList.add('hidden');
  }
};

loginBtn?.addEventListener('click', () => {
  base44.auth.loginWithProvider('google', `${window.location.origin}/panel.html`);
});

logoutBtn?.addEventListener('click', () => {
  base44.auth.logout('/');
});

const closeMenu = () => {
  if (!nav || !menuToggle) return;
  nav.classList.remove('open');
  menuToggle.classList.remove('active');
  menuToggle.setAttribute('aria-expanded', 'false');
};

if (menuToggle && nav) {
  menuToggle.addEventListener('click', () => {
    const next = !nav.classList.contains('open');
    nav.classList.toggle('open', next);
    menuToggle.classList.toggle('active', next);
    menuToggle.setAttribute('aria-expanded', String(next));
  });

  navLinks.forEach((link) => link.addEventListener('click', closeMenu));

  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (!nav.contains(target) && !menuToggle.contains(target)) closeMenu();
  });
}

const syncHeader = () => {
  if (!header) return;
  header.classList.toggle('scrolled', window.scrollY > 14);
};

syncHeader();
window.addEventListener('scroll', syncHeader, { passive: true });
window.addEventListener('resize', () => {
  if (window.innerWidth > 780) closeMenu();
});

if (revealItems.length) {
  const obs = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
  );

  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index * 35, 280)}ms`;
    obs.observe(item);
  });
}

if (heroBoard && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  let raf = 0;
  const depth = 4;

  heroBoard.addEventListener('mousemove', (event) => {
    const rect = heroBoard.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const rx = (0.5 - y) * depth;
    const ry = (x - 0.5) * depth;

    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      heroBoard.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    });
  });

  heroBoard.addEventListener('mouseleave', () => {
    heroBoard.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
  });
}

if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  interactiveCards.forEach((card) => {
    card.addEventListener('mousemove', (event) => {
      const rect = card.getBoundingClientRect();
      const px = ((event.clientX - rect.left) / rect.width - 0.5) * 6;
      const py = ((event.clientY - rect.top) / rect.height - 0.5) * -6;
      card.style.transform = `translateY(-2px) rotateX(${py.toFixed(2)}deg) rotateY(${px.toFixed(2)}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

if (form) {
  const fields = [...form.querySelectorAll('input, select, textarea')];

  fields.forEach((field) => {
    field.addEventListener('input', () => validateField(field));
    field.addEventListener('blur', () => validateField(field));
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const valid = fields.every(validateField);

    if (!valid) {
      setStatus('Revise los campos señalados antes de enviar.', 'err');
      fields.find((field) => field.getAttribute('aria-invalid') === 'true')?.focus();
      return;
    }

    const submit = form.querySelector('button[type="submit"]');
    if (submit instanceof HTMLButtonElement) submit.disabled = true;

    setStatus('Formulario validado. El envío real se activará cuando crees la entidad Lead en Base44.', 'pending');

    try {
      // Aquí irá el envío real cuando exista Lead:
      // await base44.entities.Lead.create({
      //   name: form.nombre.value.trim(),
      //   email: form.email.value.trim(),
      //   company: form.empresa.value.trim(),
      //   teamSize: form.equipo.value,
      //   message: form.mensaje.value.trim(),
      // });

      setStatus('Solicitud preparada correctamente. Falta activar la entidad Lead en Base44.', 'ok');
    } catch (error) {
      console.error('Error preparando solicitud:', error);
      setStatus('No se pudo preparar la solicitud.', 'err');
    } finally {
      if (submit instanceof HTMLButtonElement) submit.disabled = false;
    }
  });
}

updateAuthUI();