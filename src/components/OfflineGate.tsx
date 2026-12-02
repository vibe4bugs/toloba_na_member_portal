import { useConvexConnectionState } from "convex/react";
import React, { useEffect, useState } from "react";

const FIRST_CONNECT_WAIT_MS = 6000;
const RECONNECT_WAIT_MS = 2500;

const OfflineGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const connection = useConvexConnectionState();
  const [browserOnline, setBrowserOnline] = useState(() => navigator.onLine);
  const [stalled, setStalled] = useState(false);

  useEffect(() => {
    const goOnline = () => setBrowserOnline(true);
    const goOffline = () => setBrowserOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  const disconnected = !browserOnline || !connection.isWebSocketConnected;

  useEffect(() => {
    if (!disconnected) {
      setStalled(false);
      return;
    }
    if (!browserOnline) {
      setStalled(true);
      return;
    }
    const wait = connection.hasEverConnected ? RECONNECT_WAIT_MS : FIRST_CONNECT_WAIT_MS;
    const id = window.setTimeout(() => setStalled(true), wait);
    return () => window.clearTimeout(id);
  }, [browserOnline, connection.hasEverConnected, disconnected]);

  if (!stalled) return children;

  return (
    <div className="offline-screen" role="status">
      <div className="offline-inner">
        <h1>You're currently offline</h1>
        <p>Check your connection. Toloba will open again when you're back online.</p>
        <button type="button" className="btn btn-navy" onClick={() => window.location.reload()}>
          Try again
        </button>
      </div>
      <style>{`
        .offline-screen {
          min-height: 100vh;
          min-height: 100dvh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding:
            max(24px, env(safe-area-inset-top, 0px))
            20px
            max(24px, env(safe-area-inset-bottom, 0px));
          background: var(--bg);
          color: var(--ink);
        }

        .offline-inner {
          width: 100%;
          max-width: 360px;
          text-align: center;
        }

        .offline-inner h1 {
          font-size: 22px;
          font-weight: 600;
          letter-spacing: -0.03em;
          margin-bottom: 8px;
        }

        .offline-inner p {
          margin: 0 0 24px;
          color: var(--ink-muted);
          font-size: 15px;
          line-height: 1.45;
        }
      `}</style>
    </div>
  );
};

export default OfflineGate;
