import React from "react";
import { ClipboardList, Heart, Shield } from "lucide-react";
import PageMasthead from "../components/Layout/PageMasthead";
import DestinationList from "../components/Layout/DestinationList";
import { useAuth } from "../context/AuthContext";

const Participate: React.FC = () => {
  const { member } = useAuth();
  const items = [
    {
      to: "/surveys",
      title: "Fill out surveys",
      detail: "Open responses from the community",
      icon: ClipboardList,
    },
    {
      to: "/hub",
      title: "Hub & Takhmeem",
      detail: "Collections and pledges",
      icon: Heart,
    },
    ...(member?.is_portal_admin
      ? [
          {
            to: "/admin",
            title: "Admin actions",
            detail: "Manage the portal",
            icon: Shield,
          },
        ]
      : []),
  ];

  return (
    <div>
      <PageMasthead title="Participate" subtitle="Surveys and takhmeem" />
      <DestinationList items={items} />
    </div>
  );
};

export default Participate;
