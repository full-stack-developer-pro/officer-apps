import React, { useEffect, useState } from 'react';
import DataService from '../../services/data.service';
import { toast } from 'react-toastify';
import moment from 'moment';
import Sidebar from '../../sections/Sidebar';
import TopBar from '../../sections/TopBar';
import Spinner from '../../sections/Spinner';
import { TextField, Autocomplete } from "@mui/material";

const MemoReport = () => {
    const [reportData, setReportData] = useState([]);
    const [sites, setSites] = useState([]);
    const [selectedSite, setSelectedSite] = useState("");
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 768) {
                setIsSidebarOpen(false);
            }
        };
        window.addEventListener("resize", handleResize);
        handleResize();
        fetchSites();
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    const fetchSites = async () => {
        try {
            const res = await DataService.getSites();
            const sitesList = res.data?.data || [];
            setSites(sitesList);
        } catch (err) {
            console.error("Error fetching sites:", err);
            toast.error("Failed to load sites");
        }
    };

    const toggleSidebar = () => {
        setIsSidebarOpen((prev) => !prev);
    };

    useEffect(() => {
        fetchReportData();
    }, [statusFilter]);

    const fetchReportData = async () => {
        setLoading(true);
        try {
            const isSigned = statusFilter === "All" ? "" : (statusFilter === "Signed" ? "true" : "false");
            const res = await DataService.getAllMemosWithStatus(isSigned);
            setReportData(res.data?.data || []);
        } catch (err) {
            console.error("Error fetching report data:", err);
            toast.error("Failed to load memo report data");
        } finally {
            setLoading(false);
        }
    };

    const filteredData = reportData.filter(item => {
        const fullName = `${item.officerFirstName || ''} ${item.officerLastName || ''}`.toLowerCase();
        const matchesSearch = fullName.includes(searchTerm.toLowerCase());
        const matchesSite = selectedSite ? item.siteId === selectedSite : true;
        return matchesSearch && matchesSite;
    });

    return (
        <div className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
            <Sidebar isSidebarOpen={isSidebarOpen} />
            <div className="innerRight">
                <TopBar
                    title="Memo Report"
                    menu="Officers"
                    toggleSidebar={toggleSidebar}
                />
                <div className="officersSec">
                    <div className="row align-items-center mb-3">
                        <div className="col-sm-4 col-12">
                            <h3 className="colorHeadThree mb-0">Memo Acknowledgement Reports</h3>
                        </div>
                        <div className="col-sm-8 col-12 text-right d-flex justify-content-md-end justify-content-start align-items-center gap-3 mt-md-0 mt-3">
                            <Autocomplete
                                options={sites || []}
                                getOptionLabel={(opt) => opt?.siteName || ""}
                                value={sites.find((s) => s._id === selectedSite) || null}
                                onChange={(e, newValue) => {
                                    setSelectedSite(newValue?._id || "");
                                }}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label="Select Site"
                                        size="small"
                                        variant="outlined"
                                    />
                                )}
                                sx={{
                                    width: 200,
                                    backgroundColor: "white",
                                    "& .MuiOutlinedInput-root": {
                                        height: "40px",
                                    },
                                }}
                                isOptionEqualToValue={(o, v) => o?._id === v?._id}
                            />
                            <Autocomplete
                                options={["All", "Signed", "Pending"]}
                                value={statusFilter}
                                onChange={(e, newValue) => {
                                    setStatusFilter(newValue || "All");
                                }}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label="Status"
                                        size="small"
                                        variant="outlined"
                                    />
                                )}
                                sx={{
                                    width: 150,
                                    backgroundColor: "white",
                                    "& .MuiOutlinedInput-root": {
                                        height: "40px",
                                    },
                                }}
                                disableClearable
                            />
                            <TextField
                                label="Search Officer"
                                variant="outlined"
                                size="small"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                sx={{ width: 250, backgroundColor: "white" }}
                            />
                        </div>
                    </div>

                    <div className="tableScroller">
                        <table className="table table-striped table-bordered" style={{ verticalAlign: "middle" }}>
                            <thead>
                                <tr>
                                    <th style={{ whiteSpace: "nowrap" }}>Employee Name</th>
                                    <th style={{ whiteSpace: "nowrap" }}>Site</th>
                                    <th style={{ whiteSpace: "nowrap", textAlign: "center" }}>Status</th>
                                    <th style={{ whiteSpace: "nowrap" }}>Signed Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan="4" className="text-center py-5">
                                            <Spinner />
                                        </td>
                                    </tr>
                                ) : filteredData.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="text-center py-5">No records found.</td>
                                    </tr>
                                ) : (
                                    filteredData.map((item, index) => {
                                        return (
                                            <tr key={index} style={{ verticalAlign: "middle" }}>
                                                <td className="font-weight-bold">
                                                    {item.officerFirstName} {item.officerLastName}
                                                </td>
                                                <td className="text-muted">{item.siteName || '-'}</td>
                                                <td className="text-center">
                                                    <span className={`badge ${item.isSigned ? 'bg-success text-white' : 'bg-warning text-dark'}`} style={{ borderRadius: '4px', padding: '5px 10px' }}>
                                                        {item.isSigned ? 'Signed' : 'Pending'}
                                                    </span>
                                                </td>
                                                <td className="text-muted" style={{ whiteSpace: "nowrap" }}>
                                                    {item.isSigned ? moment(item.updatedAt).format('MMM D, YYYY') : '-'}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MemoReport;
