export function installedApp() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator &&
      (navigator as Navigator & { standalone?: boolean }).standalone === true)
  );
}

export function iosDevice() {
  const ua = navigator.userAgent;
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

export function iosSafari() {
  return iosDevice() && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(navigator.userAgent);
}

export function touchDevice() {
  return window.matchMedia("(pointer: coarse)").matches;
}

/**
 * Tracks the on-screen keyboard. Android resizes the page itself
 * (`interactive-widget=resizes-content`); iOS leaves fixed bars behind the
 * keyboard, so expose its height as `--keyboard-inset` for them to sit above.
 */
export function watchKeyboard() {
  const viewport = window.visualViewport;
  const root = document.documentElement;
  if (viewport) {
    const update = () => {
      const inset = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      root.style.setProperty("--keyboard-inset", `${Math.round(inset)}px`);
      root.classList.toggle("keyboard-open", inset > 120 || editing());
    };
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
  }

  if (!touchDevice()) return;
  document.addEventListener("focusin", (event) => {
    const field = event.target as HTMLElement;
    if (!field.matches("input, textarea, select")) return;
    root.classList.add("keyboard-open");
    window.setTimeout(() => field.scrollIntoView({ block: "nearest", behavior: "smooth" }), 300);
  });
  document.addEventListener("focusout", () => {
    window.setTimeout(() => {
      if (!editing()) root.classList.remove("keyboard-open");
    }, 50);
  });
}

function editing() {
  const active = document.activeElement;
  return Boolean(
    active?.matches(
      "input:not([type=checkbox]):not([type=radio]):not([type=button]):not([readonly]), textarea, select",
    ),
  );
}
