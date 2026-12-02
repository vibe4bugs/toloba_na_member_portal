import React from "react";
import { MapPin, Users } from "lucide-react";
import PageMasthead from "../components/Layout/PageMasthead";
import DestinationList from "../components/Layout/DestinationList";

const Toloba: React.FC = () => {
  return (
    <div>
      <PageMasthead title="Toloba NA" subtitle="Your jamaat and the jamiat" />
      <DestinationList
        items={[
          {
            to: "/my-jamaat",
            title: "My Jamaat",
            detail: "Your chapter roster and transfers",
            icon: Users,
          },
          {
            to: "/jamaats",
            title: "North American Jamiat",
            detail: "Jamaats across North America",
            icon: MapPin,
          },
        ]}
      />
    </div>
  );
};

export default Toloba;
