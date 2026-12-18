const header = document.querySelector('.header');
const toggle = header.querySelector('.toggle');
const navLinks = [...header.querySelectorAll('nav a')];
const sections = navLinks.map(link => document.querySelector(link.hash));

function setMenu(open) {
  header.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
}

toggle.addEventListener('click', () => setMenu(!header.classList.contains('open')));
document.addEventListener('click', event => {
  if (!header.contains(event.target) || event.target.closest('a')) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
matchMedia('(max-width: 940px)').addEventListener('change', () => setMenu(false));

let currentSection;
function updateHeader() {
  header.classList.toggle('scrolled', window.scrollY > 36);
  const marker = Math.max(100, window.innerHeight * .3);
  const index = sections.findIndex(section => {
    const rect = section.getBoundingClientRect();
    return rect.top <= marker && rect.bottom > marker;
  });
  if (index === currentSection) return;
  navLinks.forEach((link, i) => {
    if (index === i) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  currentSection = index;
}
window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('resize', updateHeader);
updateHeader();

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.replace('pending', 'revealed');
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('[data-reveal]').forEach(element => {
    element.classList.add('pending');
    observer.observe(element);
  });
}

// A troca de fotografias é sempre iniciada pelo visitante.
function photoControls(container, length, render) {
  let index = 0;
  function show(next) {
    index = (next + length) % length;
    render(index);
  }
  container.querySelector('.next').addEventListener('click', () => show(index + 1));
  container.querySelector('.prev').addEventListener('click', () => show(index - 1));
  container.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  });
  let start;
  container.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  container.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.6)) show(index + (dx < 0 ? 1 : -1));
    start = null;
  }, { passive: true });
  return show;
}

const hero = document.querySelector('.hero');
const slides = [...hero.querySelectorAll('.slide')];
photoControls(hero, slides.length, index => {
  slides.forEach((slide, i) => {
    slide.classList.toggle('active', index === i);
    slide.setAttribute('aria-hidden', String(index !== i));
  });
  hero.querySelector('.current').textContent = String(index + 1).padStart(2, '0');
  hero.querySelector('.line').style.setProperty('--progress', `${index * 100}%`);
  hero.querySelector('[aria-live]').textContent =
    `Foto ${index + 1} de ${slides.length}: ${slides[index].querySelector('img').alt}`;
});

const viewer = document.querySelector('.viewer');
const gallery = [...document.querySelectorAll('.gallery figure')];
const showPhoto = photoControls(viewer, gallery.length, index => {
  const source = gallery[index].querySelector('img');
  const image = viewer.querySelector('img');
  image.src = source.src;
  image.alt = source.alt;
  viewer.querySelector('figcaption').textContent = gallery[index].querySelector('figcaption').textContent;
});
gallery.forEach((item, index) => {
  item.querySelector('button').addEventListener('click', () => {
    showPhoto(index);
    viewer.showModal();
  });
});
viewer.querySelector('.close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
