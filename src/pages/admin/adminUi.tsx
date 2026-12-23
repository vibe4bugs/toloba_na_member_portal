import React from "react";
import "./admin.css";

/** Draft/Live pill used on every publishable item. */
export const LiveSwitch: React.FC<{
  isLive: boolean;
  onToggle: () => void;
  large?: boolean;
}> = ({ isLive, onToggle, large }) => (
  <button
    type="button"
    className={`admin-switch${large ? " admin-switch--large" : ""}`}
    role="switch"
    aria-checked={isLive}
    onClick={onToggle}
  >
    {isLive ? "Live" : "Draft"}
  </button>
);

export const ErrorText: React.FC<{ message: string | null }> = ({ message }) =>
  message ? (
    <p className="field-error" role="alert">
      {message}
    </p>
  ) : null;

export function Tabs<T extends string>({
  tabs,
  labels,
  value,
  onChange,
}: {
  tabs: readonly T[];
  labels: Record<T, string>;
  value: T;
  onChange: (tab: T) => void;
}) {
  return (
    <div className="admin-tabs" role="tablist">
      {tabs.map((item) => (
        <button
          key={item}
          type="button"
          role="tab"
          aria-selected={value === item}
          onClick={() => onChange(item)}
        >
          {labels[item]}
        </button>
      ))}
    </div>
  );
}
