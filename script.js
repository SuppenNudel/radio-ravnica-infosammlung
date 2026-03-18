const chips = document.querySelectorAll('.filter-chip');
const sections = document.querySelectorAll('.content-section');
const videoEmbeds = document.querySelectorAll('.video-embed');

const isLocalFile = window.location.protocol === 'file:';

function createYouTubeIframe(videoId, title) {
  const iframe = document.createElement('iframe');
  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
    controls: '1',
    fs: '1'
  });

  iframe.src = `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
  iframe.title = title;
  iframe.loading = 'lazy';
  iframe.allow = 'fullscreen; accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  iframe.allowFullscreen = true;
  iframe.setAttribute('allowfullscreen', '');

  return iframe;
}

function createVideoFallback(videoId, title, url) {
  const anchor = document.createElement('a');
  const backdrop = document.createElement('img');
  const overlay = document.createElement('span');
  const badge = document.createElement('span');

  anchor.className = 'video-fallback';
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noreferrer';
  anchor.setAttribute('aria-label', `${title} auf YouTube öffnen`);

  backdrop.className = 'video-fallback__image';
  backdrop.src = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  backdrop.alt = '';
  backdrop.loading = 'lazy';

  overlay.className = 'video-fallback__overlay';
  overlay.innerHTML = '<span class="video-fallback__play" aria-hidden="true">▶</span><span class="video-fallback__title"></span>';
  overlay.querySelector('.video-fallback__title').textContent = title;

  badge.className = 'video-fallback__badge';
  badge.textContent = 'Lokale Datei: Video direkt auf YouTube öffnen';

  anchor.append(backdrop, overlay, badge);

  return anchor;
}

videoEmbeds.forEach((embed) => {
  const videoId = embed.dataset.youtubeId;
  const title = embed.dataset.videoTitle || 'YouTube Video';
  const url = embed.dataset.videoUrl || `https://youtu.be/${videoId}`;

  if (!videoId) {
    return;
  }

  if (isLocalFile) {
    embed.append(createVideoFallback(videoId, title, url));
    return;
  }

  embed.append(createYouTubeIframe(videoId, title));
});

chips.forEach((chip) => {
  chip.addEventListener('click', () => {
    const filter = chip.dataset.filter;

    chips.forEach((item) => item.classList.remove('is-active'));
    chip.classList.add('is-active');

    sections.forEach((section) => {
      const matches = filter === 'all' || section.dataset.group === filter;
      section.classList.toggle('is-hidden', !matches);
    });
  });
});

const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightbox-image');
const lightboxClose = document.querySelector('.lightbox__close');
const lightboxTriggers = document.querySelectorAll('.lightbox-trigger');

function openLightbox(src, alt) {
  lightboxImage.src = src;
  lightboxImage.alt = alt;
  lightbox.style.display = 'flex';
  document.documentElement.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.style.display = 'none';
  document.documentElement.style.overflow = '';
}

lightboxTriggers.forEach((img) => {
  img.addEventListener('click', () => {
    openLightbox(img.src, img.alt);
  });
});

lightboxClose.addEventListener('click', closeLightbox);
lightboxImage.addEventListener('click', closeLightbox);

lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox || e.target === document.querySelector('.lightbox__overlay')) {
    closeLightbox();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && lightbox.style.display === 'flex') {
    closeLightbox();
  }
});

// Load mana symbols from Scryfall's symbology endpoint.
async function loadManaSymbols() {
  try {
    const manaSymbols = document.querySelectorAll('.mana--symbol');
    if (!manaSymbols.length) {
      return;
    }

    const response = await fetch('https://api.scryfall.com/symbology');
    if (!response.ok) {
      throw new Error(`Scryfall request failed with status ${response.status}`);
    }

    const { data } = await response.json();
    const symbolMap = new Map(
      data
        .filter((symbol) => symbol.svg_uri)
        .map((symbol) => [symbol.symbol, symbol.svg_uri])
    );

    manaSymbols.forEach((img) => {
      const symbol = img.dataset.symbol;
      const svgUrl = symbolMap.get(symbol);

      if (!svgUrl) {
        return;
      }

      img.src = svgUrl;
      img.loading = 'lazy';
      img.decoding = 'async';
    });
  } catch (error) {
    console.error('Failed to load mana symbols from Scryfall:', error);
  }
}

// Load symbols when page is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', loadManaSymbols);
} else {
  loadManaSymbols();
}