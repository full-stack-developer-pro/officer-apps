import { useState, useRef, useEffect } from "react";
import LoadingBar from "react-top-loading-bar";
import TopBar from "../../sections/TopBar";
import Sidebar from "../../sections/Sidebar";
import DataService from "../../services/data.service";
import { toast } from "react-toastify";
import Loader from "../../common/Loader";
import { TextField } from "@mui/material";
import { useNavigate } from "react-router-dom";
import moment from "moment";
import * as XLSX from "xlsx";
import icon from "../../images/excel.png";
import NotFound from "../../images/no-data-found.jpeg";

const FiredOfficers = () => {
    const ref = useRef();
    const navigate = useNavigate();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [allOfficers, setAllOfficers] = useState([]);
    const [filterOfficers, setFilterOfficers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [preLoader, setPreLoader] = useState(false);
    const [confirmModal, setConfirmModal] = useState({
        open: false,
        officerId: null,
        officerName: "",
        loading: false,
    });

    useEffect(() => {
        document.title = "Fired Officers || Officer Apps";
        window.scrollTo(0, 0);
        getAllFiredOfficers();
    }, []);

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

    const getAllFiredOfficers = () => {
        if (ref.current) ref.current.continuousStart();
        setPreLoader(true);
        setLoading(true);
        DataService.getFiredOfficers()
            .then((data) => {
                const officers = data?.data?.data || [];
                setAllOfficers(officers);
                setFilterOfficers(officers);
                if (ref.current) ref.current.complete();
                setLoading(false);
                setPreLoader(false);
            })
            .catch((error) => {
                toast.error("Failed to fetch Fired Officers Details");
                console.error("Failed to fetch fired officers details", error);
                if (ref.current) ref.current.complete();
                setLoading(false);
                setPreLoader(false);
            });
    };

    const handleRehireClick = (officer) => {
        setConfirmModal({
            open: true,
            officerId: officer._id,
            officerName: `${officer?.firstName || ""} ${officer?.lastName || ""}`.trim(),
            loading: false,
        });
    };

    const handleRehireConfirm = async () => {
        setConfirmModal((prev) => ({ ...prev, loading: true }));
        try {
            await DataService.rehireOfficer({
                userId: confirmModal.officerId,
                hireDate: new Date().toISOString(),
                comments: "Rehired from Fired Officers page",
            });
            toast.success("Officer rehired successfully.");
            setConfirmModal({ open: false, officerId: null, officerName: "", loading: false });
            getAllFiredOfficers();
        } catch (error) {
            console.error("Rehire failed", error);
            toast.error(error?.response?.data?.message || "Failed to rehire officer.");
            setConfirmModal((prev) => ({ ...prev, loading: false }));
        }
    };

    const handleRehireCancel = () => {
        setConfirmModal({ open: false, officerId: null, officerName: "", loading: false });
    };

    const exportToExcel = () => {
        if (!filterOfficers || filterOfficers.length === 0) {
            toast.error("No Data Available to Export");
            return;
        }

        setPreLoader(true);
        setTimeout(() => {
            const formattedData = filterOfficers.map((item, index) => ({
                "S. No.": index + 1,
                "User Name": item?.userName || "-",
                Name: `${item?.firstName || ""} ${item?.lastName || ""}`.trim() || "-",
                Email: item?.emailAddress || "-",
                Phone: item?.phoneNumber || "-",
                Organization: item?.organizationId?.firstName || "-",
                "Hire Date": item?.hireDate ? moment(item.hireDate).format("LL") : "-",
                "Status": "Inactive/Fired"
            }));

            const worksheet = XLSX.utils.json_to_sheet(formattedData);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, "Fired Officers");
            XLSX.writeFile(workbook, "Fired_Officers.xlsx");

            setPreLoader(false);
        }, 1000);
    };

    const toggleSidebar = () => {
        setIsSidebarOpen((prev) => !prev);
    };

    const filterData = (e) => {
        const searchTerm = e?.toLowerCase().trim();
        if (!searchTerm) {
            setFilterOfficers(allOfficers);
            return;
        }
        const results = allOfficers?.filter(
            (officer) =>
                officer?.firstName?.toLowerCase().includes(searchTerm) ||
                officer?.lastName?.toLowerCase().includes(searchTerm) ||
                officer?.userName?.toLowerCase().includes(searchTerm)
        );
        setFilterOfficers(results);
    };

    return (
        <>
            <LoadingBar color="#084e8a" ref={ref} height={5} />
            <div
                className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"
                    }`}
            >
                <Sidebar isSidebarOpen={isSidebarOpen} />
                <div className="innerRight">
                    <TopBar title="Fired Officers" toggleSidebar={toggleSidebar} />
                    {preLoader && <Loader />}
                    <div className="main-sec-allpage">
                        <div className="top-bar-sec-flex">
                            <h1>Fired Officers</h1>
                        </div>

                        <div className="middle-sec-home">
                            <div className="row align-items-end mb-3">
                                <div className="col-sm-6">
                                    <div className="row">
                                        <div className="col-sm-8">
                                            <label className="form-label fw-bold">Search Officer</label>
                                            <TextField
                                                placeholder="Search officer by name or username"
                                                variant="outlined"
                                                fullWidth
                                                size="small"
                                                sx={{ background: "#fff" }}
                                                type="search"
                                                onChange={(e) => filterData(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-6 text-end">
                                    <button
                                        className="filter-button"
                                        onClick={exportToExcel}
                                        disabled={preLoader || loading}
                                    >
                                        <img src={icon} alt="icon" className="me-1" />
                                        Export
                                    </button>
                                    <button className="filter-button ms-2" style={{ cursor: "default" }}>
                                        Count: {filterOfficers.length}
                                    </button>
                                </div>
                            </div>

                            {filterOfficers?.length > 0 ? (
                                <div className="tableScroller">
                                    <table className="table table-striped table-bordered">
                                        <thead>
                                            <tr className="background-color-row">
                                                <th>S.No</th>
                                                <th>User Name</th>
                                                <th>Name</th>
                                                <th>Email</th>
                                                <th>Phone</th>
                                                <th>Organization</th>
                                                <th>Hire Date</th>
                                                <th className="text-center">Status</th>
                                                <th className="text-center">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filterOfficers.map((item, index) => (
                                                <tr key={item._id}>
                                                    <td>{index + 1}</td>
                                                    <td>{item?.userName}</td>
                                                    <td>
                                                        {item?.firstName} {item?.lastName}
                                                    </td>
                                                    <td>{item?.emailAddress || "-"}</td>
                                                    <td>{item?.phoneNumber || "-"}</td>
                                                    <td>{item?.organizationId?.firstName || "-"}</td>
                                                    <td>
                                                        {item?.hireDate
                                                            ? moment(item.hireDate).format("LL")
                                                            : "-"}
                                                    </td>
                                                    <td className="text-center">
                                                        <span className="vacBadge vac-rejected">
                                                            Inactive
                                                        </span>
                                                    </td>
                                                    <td className="text-center">
                                                        <i
                                                            className="fas fa-pencil-alt"
                                                            title="Edit Officer"
                                                            style={{ cursor: "pointer", color: "#084e8a", marginRight: 10 }}
                                                            onClick={() =>
                                                                navigate(
                                                                    `/officers/manage-officers/update-officer/${item?._id}`
                                                                )
                                                            }
                                                        />
                                                        <i
                                                            className="fas fa-undo-alt"
                                                            title="Rehire Officer"
                                                            style={{ cursor: "pointer", color: "#2e7d32" }}
                                                            onClick={() => handleRehireClick(item)}
                                                        />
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
                                        <p className="m-0">No Fired Officers Found.</p>
                                    </div>
                                )
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {confirmModal.open && (
                <div className="popupOuter">
                    <div className="popupInner" style={{ minWidth: 400, maxWidth: 480 }}>
                        <i
                            className="fas fa-times hideMe"
                            onClick={handleRehireCancel}
                        />
                        <h3>Rehire Officer</h3>
                        <p>
                            Are you sure you want to rehire{" "}
                            <strong>{confirmModal.officerName}</strong>? This will
                            set the officer back to active status.
                        </p>
                        <div className="d-flex justify-content-end gap-2 mt-3">
                            <button
                                className="action-btn btn-reject"
                                onClick={handleRehireCancel}
                                disabled={confirmModal.loading}
                            >
                                Cancel
                            </button>
                            <button
                                className="action-btn btn-approve"
                                onClick={handleRehireConfirm}
                                disabled={confirmModal.loading}
                            >
                                {confirmModal.loading ? "Rehiring..." : "Rehire"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default FiredOfficers;