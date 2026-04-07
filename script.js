const contactConfig = {
  telegramUsername: "ogorodnik_77",
  instagramUrl: "https://www.instagram.com/c01lecctor?igsh=MTIyNWFwaW1tNnd4NQ%3D%3D&utm_source=qr"
};

const contactLinks = {
  telegram: document.querySelector('[data-contact="telegram"]'),
  instagram: document.querySelector('[data-contact="instagram"]')
};

const bookingForm = document.getElementById("bookingForm");
const formNote = document.getElementById("formNote");
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxVideo = document.getElementById("lightboxVideo");
const lightboxTitle = document.getElementById("lightboxTitle");
const lightboxClose = document.getElementById("lightboxClose");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");
const lightboxBackdrop = document.querySelector(".lightbox-backdrop");
const galleryShots = document.querySelectorAll("[data-lightbox-src]");

let currentGallery = [];
let currentGalleryIndex = 0;

const applyShotOrientation = (shot) => {
  const media = shot.querySelector("img, video");

  if (!media) {
    return;
  }

  const setOrientation = () => {
    const width = media.tagName === "VIDEO" ? media.videoWidth : media.naturalWidth;
    const height = media.tagName === "VIDEO" ? media.videoHeight : media.naturalHeight;

    if (!width || !height) {
      return;
    }

    const isLandscape = width >= height;
    shot.classList.toggle("is-landscape", isLandscape);
    shot.classList.toggle("is-portrait", !isLandscape);
  };

  if (media.tagName === "IMG") {
    if (media.complete && media.naturalWidth) {
      setOrientation();
      return;
    }

    media.addEventListener("load", setOrientation, { once: true });
    return;
  }

  if (media.readyState >= 1 && media.videoWidth) {
    setOrientation();
    return;
  }

  media.addEventListener("loadedmetadata", setOrientation, { once: true });
};

const applyVideoPreview = (shot) => {
  const video = shot.querySelector("video");

  if (!video) {
    return;
  }

  const previewAt = Number(video.dataset.previewAt || 0);

  const seekToPreview = () => {
    const maxTime = Math.max((video.duration || 0) - 0.12, 0);
    const safeTime = Math.max(0, Math.min(previewAt, maxTime));

    const pauseOnSeek = () => {
      video.pause();
    };

    video.addEventListener("seeked", pauseOnSeek, { once: true });
    video.currentTime = safeTime;
  };

  if (video.readyState >= 1) {
    seekToPreview();
    return;
  }

  video.addEventListener("loadedmetadata", seekToPreview, { once: true });
};

const applyContactLinks = () => {
  if (contactLinks.telegram && contactConfig.telegramUsername) {
    contactLinks.telegram.href = `https://t.me/${contactConfig.telegramUsername}`;
    contactLinks.telegram.textContent = `Telegram: @${contactConfig.telegramUsername}`;
    contactLinks.telegram.classList.remove("is-placeholder");
  } else {
    contactLinks.telegram?.classList.add("is-placeholder");
  }

  if (contactLinks.instagram && contactConfig.instagramUrl) {
    contactLinks.instagram.href = contactConfig.instagramUrl;
    contactLinks.instagram.textContent = "Instagram: открыть профиль";
    contactLinks.instagram.classList.remove("is-placeholder");
  } else {
    contactLinks.instagram?.classList.add("is-placeholder");
  }
};

const getMessageText = (data) => {
  const lines = [
    "Привет! Хочу записаться на съёмку авто.",
    `Имя: ${data.name}`,
    `Машина: ${data.car}`,
    `Формат: ${data.service}`,
    `Дата: ${data.date || "уточню отдельно"}`,
    `Контакт: ${data.contact}`,
    `Детали: ${data.details || "без дополнительных деталей"}`
  ];

  return lines.join("\n");
};

const copyText = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    return false;
  }
};

const renderLightbox = () => {
  if (!lightbox || !lightboxImage || !lightboxVideo || !lightboxTitle) {
    return;
  }

  const currentItem = currentGallery[currentGalleryIndex];

  if (!currentItem) {
    return;
  }

  if (currentItem.type === "video") {
    lightboxImage.hidden = true;
    lightboxImage.src = "";
    lightboxImage.alt = "";
    lightboxVideo.hidden = false;
    lightboxVideo.pause();
    lightboxVideo.src = currentItem.src;
    lightboxVideo.load();
  } else {
    lightboxVideo.pause();
    lightboxVideo.hidden = true;
    lightboxVideo.removeAttribute("src");
    lightboxImage.hidden = false;
    lightboxImage.src = currentItem.src;
    lightboxImage.alt = currentItem.alt || currentItem.title || "Фотография из портфолио";
  }

  lightboxTitle.textContent = currentItem.title || "";

  const showNav = currentGallery.length > 1;

  if (lightboxPrev) {
    lightboxPrev.hidden = !showNav;
  }

  if (lightboxNext) {
    lightboxNext.hidden = !showNav;
  }
};

const openLightbox = (items, startIndex = 0) => {
  if (!lightbox || !lightboxImage || !lightboxVideo || !lightboxTitle || !items.length) {
    return;
  }

  currentGallery = items;
  currentGalleryIndex = startIndex;
  renderLightbox();
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
};

const closeLightbox = () => {
  if (!lightbox || !lightboxImage || !lightboxVideo || !lightboxTitle) {
    return;
  }

  lightbox.hidden = true;
  lightboxVideo.pause();
  lightboxVideo.hidden = true;
  lightboxVideo.removeAttribute("src");
  lightboxImage.hidden = false;
  lightboxImage.src = "";
  lightboxImage.alt = "";
  lightboxTitle.textContent = "";
  currentGallery = [];
  currentGalleryIndex = 0;
  document.body.style.overflow = "";
};

const stepLightbox = (direction) => {
  if (!currentGallery.length) {
    return;
  }

  currentGalleryIndex = (currentGalleryIndex + direction + currentGallery.length) % currentGallery.length;
  renderLightbox();
};

const openChannel = (channel, messageText) => {
  if (channel === "telegram" && contactConfig.telegramUsername) {
    window.open(
      `https://t.me/${contactConfig.telegramUsername}?text=${encodeURIComponent(messageText)}`,
      "_blank",
      "noopener,noreferrer"
    );
    return true;
  }

  return false;
};

if (bookingForm) {
  const dateInput = bookingForm.querySelector('input[name="date"]');

  if (dateInput) {
    const now = new Date();
    const localDate = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0")
    ].join("-");

    dateInput.min = localDate;
  }

  bookingForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const data = Object.fromEntries(new FormData(bookingForm).entries());
    const messageText = getMessageText(data);
    const opened = openChannel("telegram", messageText);

    if (opened) {
      formNote.textContent = "Заявка подготовлена и открыта в Telegram.";
      return;
    }

    const copied = await copyText(messageText);
    formNote.textContent = copied
      ? "Контакты ещё не настроены. Текст заявки скопирован в буфер обмена."
      : "Контакты ещё не настроены. Скопируй текст заявки из окна.";

    if (!copied) {
      window.prompt("Скопируй текст заявки:", messageText);
    }
  });
}

if (galleryShots.length) {
  galleryShots.forEach((shot) => {
    applyShotOrientation(shot);
    applyVideoPreview(shot);

    shot.addEventListener("click", () => {
      const showcase = shot.closest(".project-showcase");
      const scopedShots = showcase
        ? Array.from(showcase.querySelectorAll("[data-lightbox-src]"))
        : [shot];

      const galleryItems = scopedShots.map((item) => {
        const image = item.querySelector("img");

        return {
          src: item.dataset.lightboxSrc,
          title: item.dataset.lightboxTitle || "",
          alt: image ? image.alt : "",
          type: item.dataset.lightboxType || "image"
        };
      });

      const startIndex = scopedShots.indexOf(shot);
      openLightbox(galleryItems, startIndex);
    });
  });
}

if (lightboxClose) {
  lightboxClose.addEventListener("click", closeLightbox);
}

if (lightboxPrev) {
  lightboxPrev.addEventListener("click", () => stepLightbox(-1));
}

if (lightboxNext) {
  lightboxNext.addEventListener("click", () => stepLightbox(1));
}

if (lightboxBackdrop) {
  lightboxBackdrop.addEventListener("click", closeLightbox);
}

document.addEventListener("keydown", (event) => {
  if (!lightbox || lightbox.hidden) {
    return;
  }

  if (event.key === "Escape") {
    closeLightbox();
  }

  if (event.key === "ArrowLeft") {
    stepLightbox(-1);
  }

  if (event.key === "ArrowRight") {
    stepLightbox(1);
  }
});

applyContactLinks();
