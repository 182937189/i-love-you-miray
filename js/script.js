import initGallery from "./gallery.js";

const INIT_KEY = Symbol.for("miray-love-letter.initialized");

function initialize() {
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const openButton = document.getElementById("open-letter");
  const envelope = document.querySelector(".envelope");
  const letterSection = document.getElementById("letter-section");
  const galleryButton = document.getElementById("to-gallery");
  const gallerySection = document.getElementById("gallery-section");
  const endingSection = document.getElementById("ending-section");
  const audio = document.getElementById("bg-music");
  const musicButton = document.getElementById("music-toggle");
  const musicStatus = document.getElementById("music-status");

  let galleryInitialized = false;
  let endingRevealed = false;

  function scrollTo(element) {
    element?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }

  function waitForEnvelope() {
    const flap = envelope?.querySelector(".envelope__flap");

    if (!flap || reducedMotion) {
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      let timer;

      const finish = () => {
        window.clearTimeout(timer);
        flap.removeEventListener("transitionend", onTransitionEnd);
        resolve();
      };

      const onTransitionEnd = (event) => {
        if (event.target === flap && event.propertyName === "transform") {
          finish();
        }
      };

      flap.addEventListener("transitionend", onTransitionEnd);
      timer = window.setTimeout(finish, 900);
    });
  }

  if (openButton) {
    openButton.addEventListener("click", async () => {
      if (openButton.disabled) return;

      openButton.disabled = true;
      openButton.setAttribute("aria-disabled", "true");
      envelope?.classList.add("opened");

      await waitForEnvelope();

      if (letterSection) {
        letterSection.hidden = false;
        scrollTo(letterSection);
      }
    });
  }

  function revealEndingIfAtGalleryBottom() {
    if (!gallerySection || !endingSection || gallerySection.hidden || endingRevealed) {
      return;
    }

    const galleryBottom = gallerySection.getBoundingClientRect().bottom;
    if (galleryBottom <= window.innerHeight + 2) {
      endingRevealed = true;
      endingSection.hidden = false;
    }
  }

  window.addEventListener("scroll", revealEndingIfAtGalleryBottom, { passive: true });
  window.addEventListener("resize", revealEndingIfAtGalleryBottom);

  if (gallerySection && "ResizeObserver" in window) {
    new ResizeObserver(revealEndingIfAtGalleryBottom).observe(gallerySection);
  }

  if (galleryButton) {
    galleryButton.addEventListener("click", () => {
      if (gallerySection) {
        gallerySection.hidden = false;
        scrollTo(gallerySection);
      }

      if (galleryInitialized) return;
      galleryInitialized = true;

      try {
        const result = initGallery();
        Promise.resolve(result)
          .catch((error) => {
            console.error("Could not initialize the photo gallery.", error);
          })
          .finally(revealEndingIfAtGalleryBottom);
      } catch (error) {
        console.error("Could not initialize the photo gallery.", error);
      }
    });
  }

  if (audio) {
    audio.loop = true;
  }

  function updateMusicState(message) {
    if (!audio || !musicButton) return;

    const isPlaying = !audio.paused;
    musicButton.textContent = isPlaying ? "Pause music" : "Play music";
    musicButton.setAttribute("aria-pressed", String(isPlaying));
    musicButton.setAttribute(
      "aria-label",
      isPlaying ? "Pause background music" : "Play background music"
    );

    if (musicStatus && message) {
      musicStatus.textContent = message;
    }
  }

  if (audio && musicButton) {
    musicButton.addEventListener("click", async () => {
      if (!audio.paused) {
        audio.pause();
        updateMusicState("Music is off");
        return;
      }

      musicButton.disabled = true;

      try {
        await audio.play();
        updateMusicState("Music is on");
      } catch (error) {
        updateMusicState("Music could not be played. Try again.");
        console.error("Background music could not be played.", error);
      } finally {
        musicButton.disabled = false;
      }
    });

    audio.addEventListener("play", () => updateMusicState("Music is on"));
    audio.addEventListener("pause", () => updateMusicState("Music is off"));
    audio.addEventListener("error", () => {
      updateMusicState("Music could not be loaded.");
    });

    updateMusicState("Music is off");
  }
}

if (!window[INIT_KEY]) {
  window[INIT_KEY] = true;
  initialize();
}
