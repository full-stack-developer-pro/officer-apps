import React from "react";

const OfficerTypeBadge = ({ organizationId }) => {
  const isOrg = Boolean(organizationId);
  const orgName =
    typeof organizationId === "object" ? organizationId?.firstName : "";

  return (
    <span
      className="badge px-2 py-1"
      style={{
        backgroundColor: isOrg ? "#e0f2fe" : "#f1f5f9",
        color: isOrg ? "#0369a1" : "#475569",
        border: `1px solid ${isOrg ? "#bae6fd" : "#cbd5e1"}`,
        fontSize: "11px",
        fontWeight: 600,
        borderRadius: "12px",
        whiteSpace: "nowrap",
      }}
      title={isOrg && orgName ? `Organization: ${orgName}` : "Normal Officer"}
    >
      {isOrg ? (orgName ? `Org: ${orgName}` : "Organization") : "Normal"}
    </span>
  );
};

export default OfficerTypeBadge;
