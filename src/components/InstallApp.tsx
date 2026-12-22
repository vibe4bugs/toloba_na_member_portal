import React, { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import BottomSheet from "./BottomSheet";
import { installedApp, iosDevice, iosSafari } from "../lib/device";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const InstallApp: React.FC<{ variant?: "button" | "row" }> = ({ variant = "button" }) => {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(true);
  const [ios, setIos] = useState(false);
  const [safari, setSafari] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    setInstalled(installedApp());
    setIos(iosDevice());
    setSafari(iosSafari());

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPromptEvent(null);
      setHelpOpen(false);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) return null;
  if (!promptEvent && !ios) return null;

  const install = async () => {
    if (promptEvent) {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      setPromptEvent(null);
      if (choice.outcome === "accepted") setInstalled(true);
      return;
    }
    setHelpOpen(true);
  };

  return (
    <>
      {variant === "row" ? (
        <button type="button" className="install-row pressable" onClick={() => void install()}>
          <span>Add to Home Screen</span>
          <ChevronRight size={16} />
        </button>
      ) : (
        <button type="button" className="btn btn-ghost install-app" onClick={() => void install()}>
          Install the Toloba NA app
        </button>
      )}
      {helpOpen && (
        <BottomSheet labelledBy="install-title" onClose={() => setHelpOpen(false)}>
          {(close) => (
            <>
              <h2 id="install-title">Install Toloba NA</h2>
              {safari ? (
                <ol className="install-steps">
                  <li>Tap the Share button in Safari.</li>
                  <li>Tap Add to Home Screen.</li>
                  <li>Tap Add.</li>
                </ol>
              ) : (
                <p>Open this page in Safari, then use Share and Add to Home Screen.</p>
              )}
              <button type="button" className="btn btn-navy" onClick={close}>
                Done
              </button>
            </>
          )}
        </BottomSheet>
      )}
      <style>{`
        .install-app {
          margin-top: 8px;
          width: 100%;
        }

        .install-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          background: none;
          border: none;
          border-top: 1px solid var(--border);
          margin: 0 -16px;
          padding: 12px 16px;
          min-height: 48px;
          width: calc(100% + 32px);
          font-family: inherit;
          font-size: 16px;
          color: var(--ink);
          cursor: pointer;
          text-align: left;
        }

        .install-row svg {
          color: var(--ink-muted);
          flex-shrink: 0;
        }

        .install-steps {
          padding-left: 20px;
        }

        .install-steps li + li {
          margin-top: 8px;
        }
      `}</style>
    </>
  );
};

export default InstallApp;
