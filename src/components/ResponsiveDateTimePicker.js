import React from "react";
import { DateTimePicker } from "@mui/x-date-pickers";
import dayjs from "dayjs";

const ResponsiveDateTimePicker = ({ label, value, onChange, ...props }) => {
  // Check if screen is mobile viewport
  const isMobile = window.innerWidth <= 768;

  if (isMobile) {
    // Mobile: Render native HTML5 datetime-local input
    // The value prop expects a string in 'YYYY-MM-DDTHH:mm' format
    const formattedVal = value ? dayjs(value).format("YYYY-MM-DDTHH:mm") : "";
    const minVal = props?.minDate ? dayjs(props.minDate).format("YYYY-MM-DDTHH:mm") : undefined;

    return (
      <div className="mobile-datetime-wrapper" style={{ display: "flex", flexDirection: "column", width: "100%" }}>
        {label && (
          <label className="mobile-datetime-label" style={{ fontSize: "12px", color: "#676767", marginBottom: "4px" }}>
            {label}
          </label>
        )}
        <input
          type="datetime-local"
          value={formattedVal}
          min={minVal}
          onChange={(e) => {
            const val = e.target.value; // string in YYYY-MM-DDTHH:mm format
            // Pass a dayjs object back to match MUI's onChange behavior
            onChange(val ? dayjs(val) : null);
          }}
          className="form-control form-control-sm"
          style={{
            height: "40px",
            fontSize: "14px",
            borderRadius: "4px",
            border: "1px solid #ccc",
            padding: "8px 12px",
            width: "100%",
            backgroundColor: "#fff",
            color: "#333",
            outline: "none"
          }}
        />
      </div>
    );
  }

  // Desktop: Render the original Material-UI DateTimePicker
  return (
    <DateTimePicker
      label={label}
      value={value}
      onChange={onChange}
      {...props}
    />
  );
};

export default ResponsiveDateTimePicker;
