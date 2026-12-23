import React from "react";
import { useQuery } from "convex/react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { api } from "@tolobana/convex-backend/convex/_generated/api";
import PageMasthead from "../components/Layout/PageMasthead";

type Destination = { to: string; title: string; detail: string };

const AdminActions: React.FC = () => {
  const announcements = useQuery(api.announcements.listAnnouncements);
  const surveys = useQuery(api.surveys.listSurveys);
  const collections = useQuery(api.hubCollections.listHubCollections);
  const toCheck = useQuery(api.zellePayments.listForReconciliation, {
    status_filter: "pending_verification",
  });

  const live = (rows?: { is_live: boolean }[]) =>
    rows ? `${rows.filter((r) => r.is_live).length} live of ${rows.length}` : "…";

  const content: Destination[] = [
    { to: "/admin/announcements", title: "Announcements", detail: live(announcements) },
    { to: "/admin/surveys", title: "Surveys", detail: live(surveys) },
    { to: "/hub-collections", title: "Hub collections", detail: live(collections) },
  ];
  const people: Destination[] = [
    {
      to: "/admin/payments",
      title: "Payments",
      detail: toCheck ? (toCheck.length ? `${toCheck.length} to check` : "Nothing to check") : "…",
    },
    { to: "/admin/members", title: "Members", detail: "Search, add, and edit the roster" },
    { to: "/admin/admins", title: "Admins", detail: "Who can manage the portal" },
  ];

  return (
    <div className="admin-actions-page">
      <PageMasthead title="Admin actions" />
      <div className="container" style={{ paddingTop: 16, paddingBottom: 32 }}>
        <Group items={content} />
        <div style={{ height: 24 }} />
        <Group items={people} />
      </div>
    </div>
  );
};

const Group: React.FC<{ items: Destination[] }> = ({ items }) => (
  <div className="list-group">
    {items.map((item) => (
      <Link key={item.to} to={item.to} className="list-row pressable">
        <span className="list-row-body">
          <span className="list-row-title">{item.title}</span>
          <span className="list-row-detail">{item.detail}</span>
        </span>
        <ChevronRight className="list-row-chevron" size={18} aria-hidden="true" />
      </Link>
    ))}
  </div>
);

export default AdminActions;
