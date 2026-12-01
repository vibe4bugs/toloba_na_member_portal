import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import ListPageSkeleton from "../ListPageSkeleton";

/** Sends everyone else back to Updates, with no mention of this area. */
const PortalAdminGate: React.FC = () => {
  const { member, isLoading } = useAuth();

  if (isLoading) return <ListPageSkeleton />;
  if (!member?.is_portal_admin) return <Navigate to="/announcements" replace />;
  return <Outlet />;
};

export default PortalAdminGate;
