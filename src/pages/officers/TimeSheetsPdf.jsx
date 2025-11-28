import { useState, useRef, useEffect } from "react";
import LoadingBar from "react-top-loading-bar";
import TopBar from "../../sections/TopBar";
import Sidebar from "../../sections/Sidebar";
import "../../customCss/ManageOfficers.css";
import DataService from "../../services/data.service";
import { toast } from "react-toastify";
import NotFound from "../../images/no-data-found.jpeg";
import { TextField } from "@mui/material";
import { useNavigate } from "react-router-dom";

const TimeSheetsPdf = () => {
    const ref = useRef();
    const navigate = useNavigate();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [allOfficers, setAllOfficers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");

    const filteredOfficers = allOfficers?.filter((officer) => {
        const fullName = `${officer?.firstName} ${officer?.lastName}`.toLowerCase();
        return fullName?.includes(searchTerm.toLowerCase());
    });

    useEffect(() => {
        document.title = "TimeSheet PDFs || Officer Apps";
        window.scrollTo(0, 0);
        getAllOfficers();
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

    const toggleSidebar = () => {
        setIsSidebarOpen((prev) => !prev);
    };

    const getAllOfficers = () => {
        ref.current.continuousStart();
        setLoading(true);
        DataService.getOfficers()
            .then((data) => {
                setAllOfficers(data?.data?.data);
                ref.current.complete();
                setLoading(false);
            })
            .catch((error) => {
                toast.error("Failed to fetch Officers Details");
                console.error("Failed to fetch officers details", error);
                ref.current.complete();
                setLoading(false);
            });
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
                        title="TimeSheet PDFs"
                        menu="Officers"
                        toggleSidebar={toggleSidebar}
                    />
                    <div className="officersSec">
                        <div className="row align-items-center mb-3">
                            <div className="col-sm-6 col-6">
                                <h3 className="colorHeadThree mb-0">TimeSheet PDFs by Officers</h3>
                            </div>
                            <div className="col-sm-6 col-6 text-right">
                                <TextField
                                    label="Search Officer by Name"
                                    variant="outlined"
                                    size="small"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    sx={{
                                        width: 250,
                                        backgroundColor: "white",
                                    }}
                                />
                            </div>
                        </div>
                        {allOfficers?.length > 0 ? (
                            <div className="tableScroller">
                                <table className="table table-striped table-bordered">
                                    <thead style={{ whiteSpace: "nowrap" }}>
                                        <tr>
                                            <th scope="col">User Name</th>
                                            <th scope="col">Name</th>
                                            <th scope="col">Email</th>
                                            <th scope="col">Phone</th>
                                            <th scope="col">TimeSheet</th>
                                        </tr>
                                    </thead>
                                    <tbody style={{ whiteSpace: "nowrap" }}>
                                        {filteredOfficers &&
                                            filteredOfficers?.length > 0 &&
                                            filteredOfficers?.map((item, i) => (
                                                <tr key={i}>
                                                    <td>
                                                        <p className="tData">{item?.userName}</p>
                                                    </td>
                                                    <td>
                                                        <p className="tData">
                                                            {item?.firstName} {item?.lastName}
                                                        </p>
                                                    </td>
                                                    <td>
                                                        <p className="tData">{item?.emailAddress}</p>
                                                    </td>
                                                    <td>
                                                        <p className="tData">{item?.phoneNumber}</p>
                                                    </td>
                                                    <td className="text-center">
                                                        <button
                                                            className="btn btn-primary"
                                                            onClick={() => {
                                                                navigate(`/officer-timesheet-files/${item._id}`);
                                                            }}
                                                        >
                                                            View TimeSheet
                                                        </button>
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
                                    <p className="m-0">No Officers Found.</p>
                                </div>
                            )
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};

export default TimeSheetsPdf;
