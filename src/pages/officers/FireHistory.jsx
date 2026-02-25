import { useState, useRef, useEffect } from "react";
import LoadingBar from "react-top-loading-bar";
import TopBar from "../../sections/TopBar";
import Sidebar from "../../sections/Sidebar";
import DataService from "../../services/data.service";
import { toast } from "react-toastify";
import Loader from "../../common/Loader";
import { useNavigate, useParams } from "react-router-dom";
import moment from "moment";
import NotFound from "../../images/no-data-found.jpeg";

const FireHistory = () => {
    const ref = useRef();
    const navigate = useNavigate();
    const { id } = useParams();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [fireHistory, setFireHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const [preLoader, setPreLoader] = useState(false);
    const [officerName, setOfficerName] = useState("");

    useEffect(() => {
        document.title = "Fire History || Officer Apps";
        window.scrollTo(0, 0);
        fetchFireHistory();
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

    const fetchFireHistory = () => {
        if (ref.current) ref.current.continuousStart();
        setPreLoader(true);
        setLoading(true);
        DataService.getFiredHistory(id)
            .then((res) => {
                const records = res?.data?.data || [];
                setFireHistory(records);
                if (records.length > 0 && records[0]?.userId) {
                    const user = records[0].userId;
                    setOfficerName(
                        `${user?.firstName || ""} ${user?.lastName || ""}`.trim()
                    );
                }
                if (ref.current) ref.current.complete();
                setLoading(false);
                setPreLoader(false);
            })
            .catch((error) => {
                toast.error("Failed to fetch fire history");
                console.error("Failed to fetch fire history", error);
                if (ref.current) ref.current.complete();
                setLoading(false);
                setPreLoader(false);
            });
    };

    const toggleSidebar = () => {
        setIsSidebarOpen((prev) => !prev);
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
                    <TopBar
                        title="Fire History"
                        menu="Officers"
                        subMenu="Manage Officers"
                        toggleSidebar={toggleSidebar}
                    />
                    {preLoader && <Loader />}
                    <div className="main-sec-allpage">
                        <div className="top-bar-sec-flex">
                            <h1>
                                Fire History
                                {officerName ? ` - ${officerName}` : ""}
                            </h1>
                            <button
                                className="btn btn-danger"
                                onClick={() => navigate(-1)}
                            >
                                <i className="fas fa-arrow-left me-2" />
                                Back
                            </button>
                        </div>

                        <div className="middle-sec-home">
                            {fireHistory?.length > 0 ? (
                                <div className="tableScroller">
                                    <table className="table table-striped table-bordered">
                                        <thead>
                                            <tr className="background-color-row">
                                                <th>S.No</th>
                                                <th>Hire Date/Rehire Date</th>
                                                <th>Action Date</th>
                                                <th>Reasons</th>
                                                <th>Comments</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {fireHistory.map((record, index) => (
                                                <tr key={record._id || index}>
                                                    <td>{index + 1}</td>
                                                    <td>
                                                        {record?.hireDate
                                                            ? moment(record.hireDate).format("LL")
                                                            : "-"}
                                                    </td>
                                                    <td>
                                                        {record?.actionDate
                                                            ? moment(record.actionDate).format("LL")
                                                            : "-"}
                                                    </td>
                                                    <td>
                                                        {record?.reasonsForAction?.length > 0
                                                            ? record.reasonsForAction.join(", ")
                                                            : "-"}
                                                    </td>
                                                    <td>{record?.comments || "-"}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                !loading && (
                                    <div className="text-center mt-4">
                                        <img
                                            src={NotFound}
                                            alt="noData"
                                            className="noData mb-2"
                                        />
                                        <p className="m-0">No fire history found for this officer.</p>
                                    </div>
                                )
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default FireHistory;
