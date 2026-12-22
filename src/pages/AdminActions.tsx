import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import PageMasthead from "../components/Layout/PageMasthead";

const AdminActions: React.FC = () => {
  return (
    <div className="admin-actions-page">
      <PageMasthead title="Admin actions" />

      <div className="container" style={{ paddingTop: 16 }}>
        <div className="list-group">
          <Link to="/hub-collections" className="list-row pressable">
            <span className="list-row-body">
              <span className="list-row-title">Hub collections</span>
              <span className="list-row-detail">Amount, memo, and the public payment link</span>
            </span>
            <ChevronRight className="list-row-chevron" size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminActions;
