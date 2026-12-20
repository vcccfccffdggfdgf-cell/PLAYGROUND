import './style.css';

// The journal is intentionally lightweight: native scrolling, native image loading,
// and no continuously running canvas or animation loop.
document.documentElement.classList.add('journal-ready');
document.querySelectorAll('img').forEach((image) => {
  image.loading = image.closest('.feature-image') ? 'eager' : 'lazy';
  image.decoding = 'async';
});
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    history.replaceState(null, '', link.getAttribute('href'));
  });
});
