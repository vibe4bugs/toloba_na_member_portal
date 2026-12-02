import React from "react";
import { Outlet } from "react-router-dom";

/** Hub is always reachable. The page itself shows an empty state when nothing is live. */
const HubGate: React.FC = () => {
  return <Outlet />;
};

export default HubGate;
