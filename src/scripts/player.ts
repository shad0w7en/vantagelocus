import { playerModelFrom } from '../lib/player';
import { parseProjectHash, projectHash } from '../lib/urls';

const dialog = document.querySelector<HTMLDialogElement>('#player');
const stage = dialog?.querySelector<HTMLElement>('[data-stage]');
const titleEl = dialog?.querySelector<HTMLElement>('[data-title]');
const descEl = dialog?.querySelector<HTMLElement>('[data-desc]');
const instagramEl = dialog?.querySelector<HTMLAnchorElement>('[data-instagram]');
const watchEl = dialog?.querySelector<HTMLAnchorElement>('[data-watch]');

let trigger: HTMLElement | null = null;
let openSlug: string | null = null;

function cardFor(slug: string): HTMLButtonElement | null {
  return document.querySelector<HTMLButtonElement>(`.card[data-slug="${CSS.escape(slug)}"]`);
}

function open(card: HTMLButtonElement, pushHash: boolean): void {
  if (!dialog || !stage || !titleEl || !descEl || !instagramEl || !watchEl) return;
  const data = card.dataset;
  const slug = data['slug'] ?? '';
  const model = playerModelFrom({
    slug,
    title: data['title'] ?? '',
    description: data['description'] ?? '',
    youtubeId: data['youtubeId'] ?? '',
    instagramUrl: data['instagramUrl'],
  });

  titleEl.textContent = model.title;
  descEl.textContent = model.description;
  watchEl.href = model.watchUrl;
  if (model.instagramUrl) {
    instagramEl.href = model.instagramUrl;
    instagramEl.hidden = false;
  } else {
    instagramEl.removeAttribute('href');
    instagramEl.hidden = true;
  }

  // The embed is created only now, so nothing loads until a visitor asks for it.
  const frame = document.createElement('iframe');
  frame.src = model.embedUrl;
  frame.title = `${model.title}, full video`;
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  stage.replaceChildren(frame);

  trigger = card;
  openSlug = slug;
  document.body.classList.add('scroll-lock');
  if (!dialog.open) dialog.showModal();
  if (pushHash) history.pushState(null, '', projectHash(slug));
}

function onClose(): void {
  // Removing the iframe stops playback and frees the connection.
  stage?.replaceChildren();
  document.body.classList.remove('scroll-lock');
  openSlug = null;
  if (parseProjectHash(window.location.hash)) {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  trigger?.focus();
  trigger = null;
}

function syncWithHash(): void {
  const slug = parseProjectHash(window.location.hash);
  if (slug === null) {
    if (dialog?.open) dialog.close();
    return;
  }
  const card = cardFor(slug);
  if (card && slug !== openSlug) open(card, false);
}

if (dialog) {
  dialog.addEventListener('close', onClose);
  dialog.addEventListener('click', (event) => {
    // The dialog fills the screen; a click on the empty area around the player is a click on the dialog itself.
    if (event.target === dialog) dialog.close();
  });
  dialog.querySelector('[data-close]')?.addEventListener('click', () => {
    dialog.close();
  });

  document.addEventListener('click', (event) => {
    const target = event.target as Element | null;
    const card = target?.closest<HTMLButtonElement>('.card[data-slug]');
    if (card) open(card, true);
  });

  window.addEventListener('hashchange', syncWithHash);
  syncWithHash();
}
