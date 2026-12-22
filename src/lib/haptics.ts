type Strength = "light" | "medium" | "success";

const PATTERNS: Record<Strength, number | number[]> = {
  light: 8,
  medium: 14,
  success: [10, 60, 14],
};

/**
 * Short tap feedback. Android uses the Vibration API. Safari has no haptics
 * API, but iOS 18+ ticks when a `<input switch>` is toggled, so toggle a
 * hidden one. Both only work inside a user gesture; elsewhere this is a no-op.
 */
export function haptic(strength: Strength = "light") {
  if (typeof navigator === "undefined") return;
  if ("vibrate" in navigator) {
    navigator.vibrate(PATTERNS[strength]);
    return;
  }
  if (!isAppleTouch()) return;

  const label = document.createElement("label");
  label.setAttribute("aria-hidden", "true");
  label.style.display = "none";
  const input = document.createElement("input");
  input.type = "checkbox";
  input.setAttribute("switch", "");
  label.appendChild(input);
  document.head.appendChild(label);
  label.click();
  label.remove();
}

function isAppleTouch() {
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}
