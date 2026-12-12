// Client-side helpers for safe, local gallery content.
// These checks improve handling but are not a security boundary.

const LOCAL_IMAGE_PATH =
  /^\.\.\/assets\/images\/[A-Za-z0-9][A-Za-z0-9._-]*\.(?:avif|gif|jpe?g|png|webp)$/i;

/**
 * Accept only image filenames inside the site's assets/images directory.
 * Returns false for absolute URLs, data/javascript URLs, encoded paths,
 * query strings, and path traversal.
 */
export function isLocalImagePath(value) {
  return typeof value === "string" && LOCAL_IMAGE_PATH.test(value);
}

/**
 * Return a validated image path, or null if it is not an allowed local path.
 */
export function validateLocalImagePath(value) {
  return isLocalImagePath(value) ? value : null;
}

/**
 * Set an element's text without interpreting it as HTML.
 */
export function setSafeText(element, value) {
  if (!element || !("textContent" in element)) return false;

  element.textContent = value == null ? "" : String(value);
  return true;
}

/**
 * Set a local image source and show a text fallback if the path is invalid
 * or the asset cannot be loaded. Returns false when the path is rejected.
 */
export function setLocalImageSource(image, path, fallbackText = "Image unavailable") {
  if (!image || !("src" in image)) return false;

  const safePath = validateLocalImagePath(path);
  if (!safePath) {
    image.removeAttribute("src");
    showFallback(image, fallbackText);
    return false;
  }

  image.hidden = false;
  image.addEventListener(
    "error",
    () => {
      image.removeAttribute("src");
      showFallback(image, fallbackText);
    },
    { once: true }
  );
  image.src = safePath;
  return true;
}

function showFallback(image, message) {
  image.hidden = true;

  const parent = image.parentElement;
  if (!parent || parent.querySelector("[data-image-fallback]")) return;

  const fallback = image.ownerDocument.createElement("span");
  fallback.dataset.imageFallback = "true";
  fallback.setAttribute("role", "status");
  fallback.textContent = String(message);
  parent.append(fallback);
}
