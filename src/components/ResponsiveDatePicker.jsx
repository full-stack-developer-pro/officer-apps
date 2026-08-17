import React, { useState, useEffect } from "react";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";

const ResponsiveDatePicker = ({
  label,
  value,
  onChange,
  disableFuture,
  disablePast,
  format = "MM-DD-YYYY",
  slotProps,
  ...props
}) => {
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth <= 768 : false
  );

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (isMobile) {
    const formattedVal = value ? dayjs(value).format("YYYY-MM-DD") : "";
    const maxVal = disableFuture ? dayjs().format("YYYY-MM-DD") : undefined;
    const minVal = disablePast ? dayjs().format("YYYY-MM-DD") : undefined;

    return (
      <div
        className="mobile-date-wrapper"
        style={{ display: "flex", flexDirection: "column", width: "100%" }}
      >
        {label && (
          <label
            className="mobile-date-label"
            style={{ fontSize: "12px", color: "#676767", marginBottom: "4px" }}
          >
            {label}
          </label>
        )}
        <input
          type="date"
          value={formattedVal}
          max={maxVal}
          min={minVal}
          onChange={(e) => {
            const val = e.target.value;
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
            outline: "none",
          }}
        />
      </div>
    );
  }

  return (
    <DatePicker
      label={label}
      value={value}
      onChange={onChange}
      disableFuture={disableFuture}
      disablePast={disablePast}
      format={format}
      slotProps={slotProps}
      {...props}
    />
  );
};

export default ResponsiveDatePicker;
