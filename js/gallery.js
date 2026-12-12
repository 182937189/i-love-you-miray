// Edit these entries to add or replace memories. Keep image files in assets/images.
const photos = [
  {
    src: "./assets/images/photo-1.jpg",
    caption: "One of my favorite days",
    alt: "A favorite moment together",
  },
  {
    src: "./assets/images/photo-2.jpg",
    caption: "A little moment I treasure",
    alt: "A treasured moment together",
  },
  {
    src: "./assets/images/photo-3.jpg",
    caption: "More memories with you",
    alt: "Another happy memory together",
  },
];

const initializedGalleries = new WeakSet();
const initializedDialogs = new WeakSet();

export default function initGallery() {
  const gallery = document.getElementById("photo-gallery");
  if (!gallery || initializedGalleries.has(gallery)) return;

  initializedGalleries.add(gallery);

  photos.forEach((photo, index) => {
    const card = document.createElement("figure");
    card.className = "photo-card";

    const link = document.createElement("a");
    link.href = photo.src;
    link.dataset.photoIndex = String(index);
    link.setAttribute("aria-label", `Open photo: ${photo.caption}`);

    const image = document.createElement("img");
    image.src = photo.src;
    image.alt = photo.alt;
    image.loading = "lazy";
    image.decoding = "async";

    image.addEventListener(
      "error",
      () => {
        link.dataset.unavailable = "true";
        link.setAttribute("aria-disabled", "true");
        link.setAttribute("aria-label", `Unavailable photo: ${photo.caption}`);

        const notice = document.createElement("span");
        notice.setAttribute("role", "img");
        notice.setAttribute("aria-label", `${photo.alt} — image unavailable`);
        notice.textContent = "Photo unavailable";
        link.replaceChildren(notice);
      },
      { once: true }
    );

    const caption = document.createElement("figcaption");
    caption.textContent = photo.caption;

    link.append(image);
    card.append(link, caption);
    gallery.append(card);
  });

  const dialog = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightbox-image");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const closeButton = document.getElementById("lightbox-close");
  const previousButton = document.getElementById("lightbox-prev");
  const nextButton = document.getElementById("lightbox-next");

  if (!dialog || !lightboxImage || !lightboxCaption) return;
  if (initializedDialogs.has(dialog)) return;

  initializedDialogs.add(dialog);

  let currentIndex = 0;
  let returnFocusTo = null;
  let previousBodyOverflow = "";
  let previousDocumentOverflow = "";

  function showPhoto(index) {
    currentIndex = (index + photos.length) % photos.length;
    const photo = photos[currentIndex];

    lightboxImage.hidden = false;
    lightboxImage.alt = photo.alt;
    lightboxCaption.textContent = photo.caption;
    lightboxImage.src = photo.src;
  }

  lightboxImage.addEventListener("error", () => {
    lightboxImage.hidden = true;
    lightboxCaption.textContent = `Photo unavailable: ${photos[currentIndex].caption}`;
  });

  function openLightbox(index, trigger) {
    if (!photos.length || trigger?.dataset.unavailable === "true") return;

    returnFocusTo = trigger;

    if (!dialog.open) {
      try {
        dialog.showModal();
      } catch (error) {
        console.error("Could not open the photo lightbox.", error);
        return;
      }

      previousBodyOverflow = document.body.style.overflow;
      previousDocumentOverflow = document.documentElement.style.overflow;
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
    }

    showPhoto(index);
    closeButton?.focus({ preventScroll: true });
  }

  function closeLightbox() {
    if (dialog.open) dialog.close();
  }

  gallery.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-photo-index]");
    if (!link || !gallery.contains(link)) return;

    event.preventDefault();
    if (link.dataset.unavailable === "true") return;

    openLightbox(Number(link.dataset.photoIndex), link);
  });

  closeButton?.addEventListener("click", closeLightbox);
  previousButton?.addEventListener("click", () => showPhoto(currentIndex - 1));
  nextButton?.addEventListener("click", () => showPhoto(currentIndex + 1));

  dialog.addEventListener("keydown", (event) => {
    if (!dialog.open || !photos.length) return;

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showPhoto(currentIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showPhoto(currentIndex + 1);
    }
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeLightbox();
  });

  dialog.addEventListener("close", () => {
    document.body.style.overflow = previousBodyOverflow;
    document.documentElement.style.overflow = previousDocumentOverflow;

    if (returnFocusTo?.isConnected) {
      returnFocusTo.focus({ preventScroll: true });
    }

    returnFocusTo = null;
  });
}
