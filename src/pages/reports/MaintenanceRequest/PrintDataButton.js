import React, { useRef } from "react";
import PrintMaintenanceData from "./PrintMaintenanceData";
import { useReactToPrint } from 'react-to-print';

const PrintDataButton = ({ data }) => {
  const componentRef = useRef();

  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
  });
  return (
    <>
        <button className="print-btn" onClick={handlePrint}>
          <i className="fas fa-print"></i> Print
        </button>

        <div style={{ display: "none" }}>
          <div ref={componentRef}>
            <PrintMaintenanceData reportData={data} />
          </div>
        </div>
    </>
  );
};

export default PrintDataButton;
