import React, { useEffect, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { makeFunctionReference } from "convex/server";
import { haptic } from "../../lib/haptics";

const publicKeyQuery = makeFunctionReference<"query", Record<string, never>, string | null>(
  "push:publicKey",
);

const saveSubscription = makeFunctionReference<
  "mutation",
  { endpoint: string; p256dh: string; auth: string },
  null
>("push:saveSubscription");

const removeSubscription = makeFunctionReference<"mutation", { endpoint: string }, null>(
  "push:removeSubscription",
);

type Support = "unknown" | "ready" | "unsupported" | "install";

function iosDevice() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent);
}

function standaloneApp() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator &&
      (navigator as Navigator & { standalone?: boolean }).standalone === true)
  );
}

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  const output = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) output[i] = raw.charCodeAt(i);
  return output;
}

function messageFrom(err: unknown) {
  const raw =
    err && typeof err === "object" && "data" in err && typeof err.data === "string"
      ? err.data
      : err instanceof Error && err.message
        ? err.message
        : "Notifications could not be turned on.";
  if (/push service not available/i.test(raw)) {
    return "This browser cannot deliver notifications. Open Toloba in Chrome, or from the home-screen icon.";
  }
  return raw;
}

const NotificationSection: React.FC = () => {
  const applicationKey = useQuery(publicKeyQuery, {});
  const save = useMutation(saveSubscription);
  const remove = useMutation(removeSubscription);
  const [support, setSupport] = useState<Support>("unknown");
  const [permission, setPermission] = useState<NotificationPermission | "unknown">("unknown");
  const [subscribed, setSubscribed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
      setSupport("unsupported");
      return;
    }
    if (iosDevice() && !standaloneApp()) {
      setSupport("install");
      return;
    }
    setSupport("ready");
    setPermission(Notification.permission);
    let cancelled = false;
    navigator.serviceWorker.ready
      .then((registration) => registration.pushManager.getSubscription())
      .then((subscription) => {
        if (!cancelled) setSubscribed(Boolean(subscription));
      })
      .catch(() => {
        if (!cancelled) setSupport("unsupported");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const turnOn = async () => {
    if (!applicationKey) return;
    setBusy(true);
    setError(null);
    try {
      const next = await Notification.requestPermission();
      setPermission(next);
      if (next !== "granted") return;

      const registration = await navigator.serviceWorker.ready;
      const existing = await registration.pushManager.getSubscription();
      const subscription =
        existing ??
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(applicationKey),
        }));
      const json = subscription.toJSON();
      if (!json.endpoint || !json.keys?.p256dh || !json.keys.auth) {
        throw new Error("This phone did not finish turning notifications on.");
      }
      await save({
        endpoint: json.endpoint,
        p256dh: json.keys.p256dh,
        auth: json.keys.auth,
      });
      setSubscribed(true);
    } catch (err) {
      setError(messageFrom(err));
    } finally {
      setBusy(false);
    }
  };

  const turnOff = async () => {
    setBusy(true);
    setError(null);
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        const endpoint = subscription.endpoint;
        await subscription.unsubscribe();
        await remove({ endpoint });
      }
      setSubscribed(false);
    } catch (err) {
      setError(messageFrom(err));
    } finally {
      setBusy(false);
    }
  };

  const on = subscribed && permission === "granted";
  const blocked = permission === "denied";
  const note =
    support === "install"
      ? "Add Toloba to your Home Screen, then open it from that icon."
      : support === "unsupported"
        ? "This browser cannot show notifications."
        : blocked
          ? "Notifications are blocked in your phone settings."
          : support === "ready" && applicationKey === null
            ? "Notifications are not available on this account yet."
            : null;
  const disabled =
    busy || support === "unknown" || Boolean(note) || (support === "ready" && applicationKey === undefined);
  const known = support !== "unknown";

  return (
    <div className="notify-block">
      <div className="notify-row">
        <span id="notify-label">Notifications</span>
        <span className="notify-control">
          {known && (
            <span id="notify-status" className={on ? "notify-state is-on" : "notify-state"}>
              {on ? "Enabled" : "Disabled"}
            </span>
          )}
          <button
            type="button"
            className="notify-switch"
            role="switch"
            aria-checked={on}
            aria-labelledby="notify-label"
            aria-describedby={known ? "notify-status" : undefined}
            disabled={disabled}
            onClick={() => {
              haptic();
              void (on ? turnOff() : turnOn());
            }}
          />
        </span>
      </div>
      {note && <p className="notify-note">{note}</p>}
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      <style>{`
        .notify-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          min-height: 48px;
        }

        .notify-row > span:first-child {
          font-size: 16px;
        }

        .notify-control {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .notify-state {
          font-size: 13px;
          font-weight: 600;
          color: var(--ink-muted);
        }

        .notify-state.is-on {
          color: var(--ink);
        }

        .notify-switch {
          position: relative;
          width: 44px;
          height: 44px;
          flex-shrink: 0;
          border: none;
          background: transparent;
          padding: 0;
          cursor: pointer;
        }

        .notify-switch:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        .notify-switch::before {
          content: "";
          position: absolute;
          left: 0;
          top: 8px;
          width: 44px;
          height: 28px;
          border-radius: 999px;
          background: var(--bg);
          border: 1px solid var(--border);
        }

        .notify-switch::after {
          content: "";
          position: absolute;
          top: 11px;
          left: 3px;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: var(--ink-muted);
        }

        .notify-switch[aria-checked="true"]::before {
          background: var(--ink);
          border-color: var(--ink);
        }

        .notify-switch[aria-checked="true"]::after {
          transform: translateX(16px);
          background: var(--bg);
        }

        .notify-switch:focus-visible {
          outline: none;
        }

        .notify-switch:focus-visible::before {
          box-shadow: 0 0 0 2px var(--bg), 0 0 0 4px var(--brand);
        }

        .notify-note {
          margin: 0 0 12px;
          color: var(--ink-secondary);
          font-size: 14px;
          line-height: 1.45;
        }
      `}</style>
    </div>
  );
};

export default NotificationSection;
