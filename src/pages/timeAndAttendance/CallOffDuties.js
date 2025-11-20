import { useEffect, useRef, useState } from "react";
import LoadingBar from "react-top-loading-bar";
import TopBar from "../../sections/TopBar";
import Sidebar from "../../sections/Sidebar";
import "../../customCss/ManageOfficers.css";
import NotFound from "../../images/no-data-found.jpeg";
import { TextField } from "@mui/material";

const CallOffDuties = () => {
  const ref = useRef();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(false);

  const [allDuties, setAllDuties] = useState([]);
  const [filteredDuties, setFilteredDuties] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    document.title = "Call Off Officers Duties || Officer Apps";
    window.scrollTo(0, 0);
    loadMockData();
  }, []);

  // close sidebar on small screens (same behaviour as ManageOfficers)
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  // TODO: replace this with actual API when backend is ready
  const loadMockData = () => {
    setLoading(true);
    ref.current?.continuousStart();

    // Mock / demo data – just for UI
    const mock = [
      {
        id: 1,
        absentGuard: "John Smith",
        proxyGuard: "Michael Brown",
        site: "Downtown Plaza",
        dutyTime: "08:00 AM - 04:00 PM",
        timeOff: "10:30 AM",
        timeLeft: "02:00 PM",
      },
      {
        id: 2,
        absentGuard: "Aman Kumar",
        proxyGuard: "Harpreet Singh",
        site: "Corporate Tower - A",
        dutyTime: "04:00 PM - 12:00 AM",
        timeOff: "Full Shift",
        timeLeft: "-",
      },
      {
        id: 3,
        absentGuard: "Lisa Johnson",
        proxyGuard: "Rahul Verma",
        site: "Warehouse Block 3",
        dutyTime: "12:00 AM - 08:00 AM",
        timeOff: "02:00 AM",
        timeLeft: "05:00 AM",
      },
    ];

    setTimeout(() => {
      setAllDuties(mock);
      setFilteredDuties(mock);
      setLoading(false);
      ref.current?.complete();
    }, 400); // small delay just to show loading bar
  };

  const handleSearch = (value) => {
    const term = value.toLowerCase().trim();
    setSearchTerm(value);

    if (!term) {
      setFilteredDuties(allDuties);
      return;
    }

    const filtered = allDuties.filter(
      (item) =>
        item.absentGuard.toLowerCase().includes(term) ||
        item.proxyGuard.toLowerCase().includes(term)
    );

    setFilteredDuties(filtered);
  };

  return (
    <>
      <LoadingBar color="#084e8a" ref={ref} height={5} />
      <div
        className={`main_layout ${
          isSidebarOpen ? "sidebar-open" : "sidebar-closed"
        }`}
      >
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar
            title="Call Off Officers Duties"
            menu="Officers"
            toggleSidebar={toggleSidebar}
          />

          <div className="officersSec">
            <div className="row align-items-center mb-3">
              <div className="col-sm-6 col-6">
                <h3 className="colorHeadThree mb-0">
                  Call Off / Substitute Duties
                </h3>
                <div className="row mt-3">
                  <div className="col-sm-6">
                    <form autoComplete="off">
                      <TextField
                        label="Search by officer"
                        variant="outlined"
                        autoComplete="new-password"
                        name="calloff-search-input"
                        fullWidth
                        size="small"
                        sx={{ background: "#fff" }}
                        type="search"
                        value={searchTerm}
                        onChange={(e) => handleSearch(e.target.value)}
                        helperText="Search by Absent Guard or Proxy/Substitute Guard"
                      />
                    </form>
                  </div>
                </div>
              </div>

              {/* Right side kept empty for now – you can add filters/export later */}
              <div className="col-sm-6 col-6 text-right"></div>
            </div>

            {filteredDuties && filteredDuties.length > 0 ? (
              <div className="tableScroller">
                <table className="table table-striped">
                  <thead style={{ whiteSpace: "nowrap" }}>
                    <tr>
                      <th scope="col">Absent Guard</th>
                      <th scope="col">Proxy / Substitute Guard</th>
                      <th scope="col">Site</th>
                      <th scope="col">Duty Time</th>
                      <th scope="col">Time Off</th>
                      <th scope="col">Time Left</th>
                    </tr>
                  </thead>
                  <tbody style={{ whiteSpace: "nowrap" }}>
                    {filteredDuties.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <p className="tData">{item.absentGuard}</p>
                        </td>
                        <td>
                          <p className="tData">{item.proxyGuard}</p>
                        </td>
                        <td>
                          <p className="tData">{item.site}</p>
                        </td>
                        <td>
                          <p className="tData">{item.dutyTime}</p>
                        </td>
                        <td>
                          <p className="tData">{item.timeOff}</p>
                        </td>
                        <td>
                          <p className="tData">{item.timeLeft}</p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              !loading && (
                <div className="text-center mt-4">
                  <img src={NotFound} alt="noData" className="noData mb-2" />
                  <p className="m-0">No Call Off Duties Found.</p>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default CallOffDuties;
