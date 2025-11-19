// ScheduleSheet.jsx
import React, { useMemo, useState, useRef } from "react";
import { AgGridReact } from "ag-grid-react";
import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import { Button, Box, TextField } from "@mui/material";
import Typography from "@mui/material/Typography";
import moment from "moment";

ModuleRegistry.registerModules([AllCommunityModule]);

const flattenSchedules = (schedules = []) => {
  const rows = [];
  (schedules || []).forEach((sched) => {
    const site = sched?.siteId || {};
    const officer = sched?.officerId || {};
    (sched.dates || []).forEach((d) => {
      const startRaw =
        d?.startDateTime?.replace?.(/Z$/, "") || d?.startDateTime;
      const endRaw = d?.endDateTime?.replace?.(/Z$/, "") || d?.endDateTime;
      const start = startRaw ? moment.utc(startRaw) : null;
      const end = endRaw ? moment.utc(endRaw) : null;
      const dateDisplay = d?.date
        ? moment(d.date).format("MMM D, YYYY")
        : start
        ? start.format("MMM D, YYYY")
        : "";
      const startDisplay = start ? start.format("h:mm A") : "";
      const endDisplay = end ? end.format("h:mm A") : "";
      const timeDisplay =
        startDisplay && endDisplay
          ? `${startDisplay} — ${endDisplay}`
          : startDisplay || endDisplay || "";
      rows.push({
        scheduleId: sched._id || "",
        officerName:
          (officer?.firstName || "") +
          (officer?.lastName ? " " + officer?.lastName : ""),
        siteName: site?.siteName || "",
        date: dateDisplay,
        time: timeDisplay,
        raw: sched,
      });
    });
  });
  return rows;
};

const ScheduleSheet = ({ scheduled = [] }) => {
  const [quickFilter, setQuickFilter] = useState("");
  const gridApiRef = useRef(null);
  const rowData = useMemo(() => flattenSchedules(scheduled), [scheduled]);

  const columnDefs = [
    {
      headerName: "Officer",
      field: "officerName",
      pinned: "left",
      flex: 1,
      minWidth: 180,
    },
    { headerName: "Site", field: "siteName", flex: 1, minWidth: 180 },
    { headerName: "Date", field: "date", width: 140 },
    { headerName: "Time", field: "time", width: 180 },
  ];

  const defaultColDef = {
    sortable: true,
    filter: false,
    resizable: true,
    minWidth: 80,
  };

  const onGridReady = (params) => {
    gridApiRef.current = params.api;
    try {
      params.api.sizeColumnsToFit();
    } catch (e) {}
  };

  const debRef = useRef();
  const handleFilterInput = (value) => {
    if (debRef.current) clearTimeout(debRef.current);
    debRef.current = setTimeout(() => {
      setQuickFilter(value);
    }, 180);
  };

  const exportCsv = () => {
    if (gridApiRef.current?.exportDataAsCsv)
      gridApiRef.current.exportDataAsCsv({ fileName: "schedules.csv" });
  };

  return (
    <Box sx={{ width: "100%", mt: 3 }}>
      <Box display="flex" gap={2} mb={2} alignItems="center">
        <TextField
          placeholder="Search (officer, site, date...)"
          size="small"
          onChange={(e) => handleFilterInput(e.target.value)}
          sx={{ width: 360 }}
        />
        <Button variant="contained" onClick={exportCsv}>
          Export CSV
        </Button>
        <Box sx={{ ml: "auto", color: "text.secondary", fontSize: 13 }}>
          Rows: {rowData.length}
        </Box>
      </Box>

      <div className="ag-theme-alpine" style={{ height: 420, width: "100%" }}>
        <AgGridReact
          rowData={rowData}
          columnDefs={columnDefs}
          defaultColDef={defaultColDef}
          pagination={true}
          paginationPageSize={50}
          onGridReady={onGridReady}
          quickFilterText={quickFilter}
          suppressMenu={true} 
        />
      </div>

      <Typography
        variant="caption"
        sx={{ display: "block", mt: 1, color: "text.secondary" }}
      >
        Showing one row per slot. Use the search box to quickly filter by
        officer, site or date.
      </Typography>
    </Box>
  );
};

export default ScheduleSheet;
