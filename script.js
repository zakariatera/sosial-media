const PROFILE_CONFIG = {
  avatar: 'mahiru.jpg',
  name: 'Zakaria Tera',
  bio: 'Web Developer',
  footer: '© 2026 Zakaria Tera • All rights reserved'
};

const APP_LINKS = {
  ml: 'https://play.google.com/store/apps/details?id=com.mobile.legends',
  spike: 'https://play.google.com/store/apps/details?id=com.daerisoft.thespikerm',
  uma: 'https://play.google.com/store/apps/details?id=jp.co.cygames.umamusume',
  opbr: 'https://play.google.com/store/apps/details?id=com.bandainamcoent.opbrww',
  webtoon: 'https://play.google.com/store/apps/details?id=com.naver.linwebtoon',
  wibuku: 'https://play.google.com/store/search?q=wibuku&c=apps',
  mangaevo: 'https://play.google.com/store/search?q=manga+evo&c=apps'
};

const FALLBACK_AVATAR =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#00f2ff"/>
          <stop offset="100%" stop-color="#a855f7"/>
        </linearGradient>
      </defs>
      <rect width="120" height="120" fill="#131326"/>
      <circle cx="60" cy="46" r="22" fill="url(#g)" opacity="0.9"/>
      <path d="M24 108c4-22 20-34 36-34s32 12 36 34" fill="url(#g)" opacity="0.85"/>
    </svg>`
  );

let activePopup = null;
let toastTimer = null;

function initProfile() {
  const avatarEl = document.getElementById('profileAvatar');
  const nameEl = document.getElementById('profileNameText');
  const bioEl = document.getElementById('profileBio');
  const footerEl = document.getElementById('profileFooter');

  if (avatarEl) {
    avatarEl.src = PROFILE_CONFIG.avatar;
    avatarEl.alt = `Foto profil ${PROFILE_CONFIG.name}`;
    avatarEl.addEventListener(
      'error',
      () => {
        avatarEl.src = FALLBACK_AVATAR;
      },
      { once: true }
    );
  }

  if (nameEl) nameEl.textContent = PROFILE_CONFIG.name;
  if (bioEl) bioEl.textContent = PROFILE_CONFIG.bio;
  if (footerEl) footerEl.textContent = PROFILE_CONFIG.footer;
}

function openPopup(popupId) {
  const popup = document.getElementById(popupId);
  if (!popup) return;

  if (activePopup && activePopup !== popup) {
    closePopup(activePopup.id);
  }

  popup.classList.add('show');
  popup.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  activePopup = popup;

  const closeBtn = popup.querySelector('.popup-close');
  if (closeBtn) closeBtn.focus();
}

function closePopup(popupId) {
  const popup = document.getElementById(popupId);
  if (!popup) return;

  popup.classList.remove('show');
  popup.setAttribute('aria-hidden', 'true');

  if (activePopup === popup) {
    activePopup = null;
    document.body.classList.remove('modal-open');
  }
}

function openAppLink(appKey) {
  const url = APP_LINKS[appKey];
  if (!url) return;
  window.open(url, '_blank', 'noopener,noreferrer');
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('show');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2400);
}

async function handleShare() {
  const shareData = {
    title: document.title,
    text: `${PROFILE_CONFIG.name} — ${PROFILE_CONFIG.bio}`,
    url: window.location.href
  };

  if (navigator.share) {
    try {
      await navigator.share(shareData);
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }

  try {
    await navigator.clipboard.writeText(window.location.href);
    showToast('Link profil disalin!');
  } catch {
    showToast('Salin URL dari address bar browser.');
  }
}

function bindEvents() {
  document.querySelectorAll('[data-popup-target]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      openPopup(trigger.dataset.popupTarget);
    });
  });

  document.querySelectorAll('.popup').forEach((popup) => {
    popup.addEventListener('click', (event) => {
      if (event.target === popup) {
        closePopup(popup.id);
      }
    });
  });

  document.querySelectorAll('[data-popup-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      closePopup(btn.dataset.popupClose);
    });
  });

  document.querySelectorAll('[data-app]').forEach((option) => {
    option.addEventListener('click', () => {
      openAppLink(option.dataset.app);
    });
  });

  const shareBtn = document.getElementById('shareBtn');
  if (shareBtn) {
    shareBtn.addEventListener('click', handleShare);
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && activePopup) {
      closePopup(activePopup.id);
    }
  });
}

function registerServiceWorker() {
  const isHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  if (isHttp && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('service-worker.js').catch(() => {});
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initProfile();
  bindEvents();
  registerServiceWorker();
});
