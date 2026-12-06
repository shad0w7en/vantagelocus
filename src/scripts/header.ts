const header = document.querySelector<HTMLElement>('#site-header');
const THRESHOLD = 40;

function update(): void {
  header?.toggleAttribute('data-scrolled', window.scrollY > THRESHOLD);
}

window.addEventListener('scroll', update, { passive: true });
update();
