import React, { useState, useEffect } from "react";
import Sidebar from "../sections/Sidebar";
import TopBar from "../sections/TopBar";
import "../customCss/WorkOrderForm.css";
import Logo from "../images/logo.png";
import DataService from "../services/data.service";
import { toast } from "react-toastify";
import { useLocation, useNavigate } from "react-router-dom";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

import { workOrderPdfMap } from "../constants/pdfCoordinates/workOrderMap";
import { generateWorkOrderPDF } from "../utils/pdfGenerator";

const WorkOrderForm = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { organizationId: orgIdFromState, organizationName: orgNameFromState, organizationEmail: orgEmailFromState, organizationPhone: orgPhoneFromState, mode: modeFromState, workOrderData } = location.state || {};

    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [serialNumber, setSerialNumber] = useState("");
    const [mode, setMode] = useState("CREATE");
    const [isLoading, setIsLoading] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);
    const [backendId, setBackendId] = useState(null);

    const initialFormData = {
        jobNumber: "",
        providerCompanyName: orgNameFromState || "",
        providerContactPhone: orgPhoneFromState || "",
        providerPayRate: "",
        providerContactName: "",
        providerContactEmail: orgEmailFromState || "",
        providerAdditionalComments: "",
        clientCustomer: "",
        clientRequestNumber: "",
        clientAddress: "",
        clientCityStateZip: "",
        clientStoreLocationNumber: "",
        clientAdditionalComments: "",
        serviceStartDate: "",
        serviceEndDate: "",
        serviceType: "",
        servicePostLocation: "",
        serviceReason: "",
        servicePatrolVehicle: "",
        serviceNoOfficers: "",
        serviceUniform: "",
        serviceArmedUnarmed: "",
        serviceAdditionalComments: "",
        hoursMonday: "",
        hoursTuesday: "",
        hoursWednesday: "",
        hoursThursday: "",
        hoursFriday: "",
        hoursSaturday: "",
        hoursSunday: "",
        hoursAdditionalComments: "",
        organizationId: orgIdFromState || "",
    };

    const [formData, setFormData] = useState(initialFormData);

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

    useEffect(() => {
        if (modeFromState === 'EDIT' && workOrderData) {
            setFormData(workOrderData);
            setSerialNumber(workOrderData.serialNumber);
            setBackendId(workOrderData._id);
            setMode('EDIT');
        } else if (mode === 'CREATE' && !serialNumber) {
            setSerialNumber("WO-" + Date.now().toString().slice(-6));
        }
    }, [modeFromState, workOrderData, mode]);


    const toggleSidebar = () => {
        setIsSidebarOpen((prev) => !prev);
    };

    const handleChange = (e) => {
        const { id, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [id]: value,
        }));
    };

    /* const fillDemoData = () => {
        setSerialNumber("WO-" + Date.now().toString().slice(-6));
        setFormData(prev => ({
            ...prev,
            jobNumber: "JOB-2024-001",
            providerCompanyName: "SBG Security Group",
            providerContactPhone: "(555) 123-4567",
            providerPayRate: "25.00",
            providerContactName: "John Smith",
            providerContactEmail: "john.smith@sbgsecurity.com",
            providerAdditionalComments: "Available 24/7 for emergency calls",
            clientCustomer: "ABC Retail Store",
            clientRequestNumber: "REQ-2024-0042",
            clientAddress: "123 Main Street",
            clientCityStateZip: "Los Angeles, CA 90001",
            clientStoreLocationNumber: "Store #1234",
            clientAdditionalComments: "Main entrance security required",
            serviceStartDate: "01/29/2024",
            serviceEndDate: "02/28/2024",
            serviceType: "Static Guard",
            servicePostLocation: "Inside - Main Entrance",
            serviceReason: "Holiday Season Security",
            servicePatrolVehicle: "No",
            serviceNoOfficers: "2",
            serviceUniform: "SBG Standard Uniform",
            serviceArmedUnarmed: "Unarmed",
            serviceAdditionalComments: "Officers should arrive 15 minutes before shift",
            hoursMonday: "8:00 AM - 6:00 PM",
            hoursTuesday: "8:00 AM - 6:00 PM",
            hoursWednesday: "8:00 AM - 6:00 PM",
            hoursThursday: "8:00 AM - 6:00 PM",
            hoursFriday: "8:00 AM - 8:00 PM",
            hoursSaturday: "10:00 AM - 8:00 PM",
            hoursSunday: "10:00 AM - 6:00 PM",
            hoursAdditionalComments: "Extended hours during weekends",
        }));
        setMode("CREATE");
        setBackendId(null);
        toast.info("Demo data filled! Click Submit to save.");
    }; */

    const handleSerialSearch = async () => {
        if (!serialNumber.trim()) return;

        setIsLoading(true);
        try {
            const response = await DataService.getWorkOrderBySerial(serialNumber);
            if (response.data && response.data.data) {
                setFormData(response.data.data);
                setBackendId(response.data.data._id);
                setMode("VIEW");
                toast.success("Work Order found.");
            }
        } catch (error) {
            if (error.response && error.response.status === 404) {
                setMode("CREATE");
                setFormData(initialFormData);
                setBackendId(null);
                toast.info("New Work Order. Please fill in details.");
            } else {
                toast.error("Error searching for Work Order.");
                console.error(error);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreate = async () => {
        if (!serialNumber.trim()) {
            toast.error("Please enter a Serial Number.");
            return;
        }

        setIsLoading(true);
        try {
            const payload = { ...formData, serialNumber };
            const response = await DataService.createWorkOrder(payload);
            setFormData(response.data.data);
            setSerialNumber(response.data.data.serialNumber);
            setBackendId(response.data.data._id);
            setMode("VIEW");
            toast.success("Work Order created successfully!");

            if (orgIdFromState) {
                setTimeout(() => {
                    navigate("/organizations/manage-organizations");
                }, 1500);
            }
        } catch (error) {
            if (error.response && error.response.data && error.response.data.message) {
                toast.error(error.response.data.message);
            } else {
                toast.error("Failed to create Work Order.");
            }
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdate = async () => {
        if (!backendId) return;

        setIsLoading(true);
        try {
            const payload = { ...formData, serialNumber };
            const response = await DataService.updateWorkOrder(backendId, payload);
            setFormData(response.data.data);
            setSerialNumber(response.data.data.serialNumber);
            setMode("VIEW");
            toast.success("Work Order updated successfully!");

            if (orgIdFromState) {
                setTimeout(() => {
                    navigate("/organizations/manage-organizations");
                }, 1500);
            }
        } catch (error) {
            if (error.response && error.response.status === 400) {
                toast.error(error.response.data.message || "Failed to update Work Order.");
            } else {
                toast.error("Failed to update Work Order.");
            }
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!backendId) return;

        if (!window.confirm("Are you sure you want to delete this Work Order?")) return;

        setIsLoading(true);
        try {
            await DataService.deleteWorkOrder(backendId);
            setSerialNumber("");
            setFormData(initialFormData);
            setBackendId(null);
            setMode("CREATE");
            toast.success("Work Order deleted.");
        } catch (error) {
            toast.error("Failed to delete Work Order.");
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDownloadPDF = async () => {
        setIsDownloading(true);
        try {
            await generateWorkOrderPDF({ ...formData, serialNumber });
        } catch (error) {
            console.error("Error generating PDF:", error);
            toast.error("Failed to generate PDF");
        } finally {
            setIsDownloading(false);
        }
    };

    const isReadOnly = mode === "VIEW";

    const dayToField = {
        Monday: "hoursMonday",
        Tuesday: "hoursTuesday",
        Wednesday: "hoursWednesday",
        Thursday: "hoursThursday",
        Friday: "hoursFriday",
        Saturday: "hoursSaturday",
        Sunday: "hoursSunday",
    };

    const isFormValuesEmpty = () => {
        const { organizationId, _id, __v, createdAt, updatedAt, serialNumber, clientCustomer, ...rest } = formData;
        const otherFieldsEmpty = Object.values(rest).every(x => x === null || x === "");
        const clientCustomerEmpty = !clientCustomer || (clientCustomer === (orgNameFromState || ""));

        return otherFieldsEmpty && clientCustomerEmpty;
    };

    return (
        <div
            className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"
                }`}
        >
            <Sidebar isSidebarOpen={isSidebarOpen} />
            <div className="innerRight">
                <TopBar
                    title="Work Order Form"
                    menu="Organizations"
                    toggleSidebar={toggleSidebar}
                />

                <div className="work-order-container">
                    {mode === "VIEW" && (
                        <div style={{ width: "210mm", marginBottom: "20px", display: "flex", justifyContent: "flex-end", alignItems: 'center', background: '#fff', padding: '15px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginRight: 'auto' }}>
                                {/* <button
                                onClick={fillDemoData}
                                className="btn btn-outline-secondary"
                                style={{ padding: '8px 15px', background: '#f0f0f0', border: '1px dashed #999' }}
                                title="Fill form with sample data for testing"
                            >
                                Fill Demo Data
                            </button> */}
                            </div>

                            <div style={{ display: "flex", gap: "10px" }}>
                                <button
                                    className="btn btn-info"
                                    onClick={handleDownloadPDF}
                                    disabled={isDownloading}
                                    style={{ display: 'flex', alignItems: 'center', gap: '5px' }}
                                >
                                    {isDownloading ? "Downloading..." : "Download"}
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="work-order-paper">
                        <div className="work-order-header">
                            <div className="logo-section">
                                <img src={Logo} alt="SBG Security" />
                            </div>
                            <div className="title-section">
                                <h1>WORK ORDER</h1>
                            </div>
                            <div style={{ width: "150px" }}></div>
                        </div>

                        <div className="job-number-section" style={{ display: 'flex', gap: '20px' }}>
                            <div style={{ flex: 1 }}>
                                <label htmlFor="serialNumber">Serial Number:</label>
                                <input
                                    type="text"
                                    id="serialNumber"
                                    className="form-input-line"
                                    value={serialNumber}
                                    onChange={(e) => setSerialNumber(e.target.value)}
                                    readOnly={isReadOnly}
                                    placeholder="Enter Serial Number"
                                />
                            </div>
                            <div style={{ flex: 1 }}></div>
                        </div>

                        <div className="job-number-section">
                            <label htmlFor="jobNumber">Job Number:</label>
                            <input
                                type="text"
                                id="jobNumber"
                                className="form-input-line"
                                value={formData.jobNumber}
                                onChange={handleChange}
                                readOnly={isReadOnly}
                            />
                        </div>

                        <div className="section-header">PROVIDER DETAILS</div>
                        <table className="work-order-table">
                            <tbody>
                                <tr>
                                    <td className="label-cell">Company Name</td>
                                    <td className="input-cell">
                                        <input type="text" id="providerCompanyName" className="table-input" value={formData.providerCompanyName} onChange={handleChange} readOnly={isReadOnly} />
                                    </td>
                                </tr>
                                <tr>
                                    <td className="label-cell">Contact Phone</td>
                                    <td className="input-cell">
                                        <input type="text" id="providerContactPhone" className="table-input" value={formData.providerContactPhone} onChange={handleChange} readOnly={isReadOnly} />
                                    </td>
                                </tr>
                                <tr>
                                    <td className="label-cell">Pay Rate</td>
                                    <td className="input-cell" style={{ position: 'relative' }}>
                                        <span className="currency-symbol">$</span>
                                        <input type="text" id="providerPayRate" className="table-input currency-input" value={formData.providerPayRate} onChange={handleChange} readOnly={isReadOnly} />
                                    </td>
                                </tr>
                                <tr>
                                    <td className="label-cell">Contact Name</td>
                                    <td className="input-cell">
                                        <input type="text" id="providerContactName" className="table-input" value={formData.providerContactName} onChange={handleChange} readOnly={isReadOnly} />
                                    </td>
                                </tr>
                                <tr>
                                    <td className="label-cell">Contact Email</td>
                                    <td className="input-cell">
                                        <input type="email" id="providerContactEmail" className="table-input" value={formData.providerContactEmail} onChange={handleChange} readOnly={isReadOnly} />
                                    </td>
                                </tr>
                                <tr>
                                    <td className="label-cell" style={{ verticalAlign: 'top', height: '60px' }}>Additional Comments</td>
                                    <td className="input-cell" style={{ height: '60px' }}>
                                        <textarea id="providerAdditionalComments" className="table-input" style={{ resize: 'none' }} value={formData.providerAdditionalComments} onChange={handleChange} readOnly={isReadOnly}></textarea>
                                    </td>
                                </tr>
                            </tbody>
                        </table>

                        <div className="section-header">CLIENTS DETAILS</div>
                        <table className="work-order-table">
                            <tbody>
                                <tr>
                                    <td className="label-cell">Customer</td>
                                    <td className="input-cell">
                                        <input type="text" id="clientCustomer" className="table-input" value={formData.clientCustomer} onChange={handleChange} readOnly={isReadOnly} />
                                    </td>
                                </tr>
                                <tr>
                                    <td className="label-cell">Client Request #</td>
                                    <td className="input-cell">
                                        <input type="text" id="clientRequestNumber" className="table-input" value={formData.clientRequestNumber} onChange={handleChange} readOnly={isReadOnly} />
                                    </td>
                                </tr>
                                <tr>
                                    <td className="label-cell">Address</td>
                                    <td className="input-cell">
                                        <input type="text" id="clientAddress" className="table-input" value={formData.clientAddress} onChange={handleChange} readOnly={isReadOnly} />
                                    </td>
                                </tr>
                                <tr>
                                    <td className="label-cell">City, State and Zip code</td>
                                    <td className="input-cell">
                                        <input type="text" id="clientCityStateZip" className="table-input" value={formData.clientCityStateZip} onChange={handleChange} readOnly={isReadOnly} />
                                    </td>
                                </tr>
                                <tr>
                                    <td className="label-cell">Store/Location #</td>
                                    <td className="input-cell">
                                        <input type="text" id="clientStoreLocationNumber" className="table-input" value={formData.clientStoreLocationNumber} onChange={handleChange} readOnly={isReadOnly} />
                                    </td>
                                </tr>
                                <tr>
                                    <td className="label-cell" style={{ verticalAlign: 'top', height: '60px' }}>Additional Comments</td>
                                    <td className="input-cell" style={{ height: '60px' }}>
                                        <textarea id="clientAdditionalComments" className="table-input" style={{ resize: 'none' }} value={formData.clientAdditionalComments} onChange={handleChange} readOnly={isReadOnly}></textarea>
                                    </td>
                                </tr>
                            </tbody>
                        </table>

                    </div>


                    <div className="work-order-paper">
                        <div className="section-header" style={{ marginTop: 0 }}>SERVICE DETAILS</div>
                        <table className="work-order-table">
                            <tbody>
                                <tr>
                                    <td className="label-cell">Start Date</td>
                                    <td className="input-cell">
                                        <input type="text" id="serviceStartDate" className="table-input" value={formData.serviceStartDate} onChange={handleChange} readOnly={isReadOnly} />
                                    </td>
                                </tr>
                                <tr>
                                    <td className="label-cell">End Date</td>
                                    <td className="input-cell">
                                        <input type="text" id="serviceEndDate" className="table-input" value={formData.serviceEndDate} onChange={handleChange} readOnly={isReadOnly} />
                                    </td>
                                </tr>
                                <tr>
                                    <td className="label-cell">Service Type</td>
                                    <td className="input-cell">
                                        <input type="text" id="serviceType" className="table-input" value={formData.serviceType} onChange={handleChange} readOnly={isReadOnly} />
                                    </td>
                                </tr>
                                <tr>
                                    <td className="label-cell">Post Location-Inside/outside</td>
                                    <td className="input-cell">
                                        <input type="text" id="servicePostLocation" className="table-input" value={formData.servicePostLocation} onChange={handleChange} readOnly={isReadOnly} />
                                    </td>
                                </tr>
                                <tr>
                                    <td className="label-cell">Reason for Request</td>
                                    <td className="input-cell">
                                        <input type="text" id="serviceReason" className="table-input" value={formData.serviceReason} onChange={handleChange} readOnly={isReadOnly} />
                                    </td>
                                </tr>
                                <tr>
                                    <td className="label-cell">Patrol Vehicle</td>
                                    <td className="input-cell">
                                        <input type="text" id="servicePatrolVehicle" className="table-input" value={formData.servicePatrolVehicle} onChange={handleChange} readOnly={isReadOnly} />
                                    </td>
                                </tr>
                                <tr>
                                    <td className="label-cell">No. of Officers</td>
                                    <td className="input-cell">
                                        <input type="number" id="serviceNoOfficers" className="table-input" value={formData.serviceNoOfficers} onChange={handleChange} readOnly={isReadOnly} />
                                    </td>
                                </tr>
                                <tr>
                                    <td className="label-cell">Uniform</td>
                                    <td className="input-cell">
                                        <input type="text" id="serviceUniform" className="table-input" value={formData.serviceUniform} onChange={handleChange} readOnly={isReadOnly} />
                                    </td>
                                </tr>
                                <tr>
                                    <td className="label-cell">Armed/Unarmed Officer</td>
                                    <td className="input-cell">
                                        <input type="text" id="serviceArmedUnarmed" className="table-input" value={formData.serviceArmedUnarmed} onChange={handleChange} readOnly={isReadOnly} />
                                    </td>
                                </tr>
                                <tr>
                                    <td className="label-cell" style={{ verticalAlign: 'top', height: '60px' }}>Additional Comments</td>
                                    <td className="input-cell" style={{ height: '60px' }}>
                                        <textarea id="serviceAdditionalComments" className="table-input" style={{ resize: 'none' }} value={formData.serviceAdditionalComments} onChange={handleChange} readOnly={isReadOnly}></textarea>
                                    </td>
                                </tr>
                            </tbody>
                        </table>

                        <div className="section-header">Hours of Operations</div>
                        <table className="work-order-table">
                            <thead>
                                <tr>
                                    <th className="label-cell" style={{ border: '2px solid #000', padding: '5px 10px', textAlign: 'left' }}>Days</th>
                                    <th className="input-cell" style={{ border: '2px solid #000', padding: '5px 10px', textAlign: 'left', fontWeight: 'bold' }}>Hours</th>
                                </tr>
                            </thead>
                            <tbody>
                                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                                    <tr key={day}>
                                        <td className="label-cell">{day}</td>
                                        <td className="input-cell">
                                            <input
                                                type="text"
                                                id={dayToField[day]}
                                                className="table-input"
                                                value={formData[dayToField[day]]}
                                                onChange={handleChange}
                                                readOnly={isReadOnly}
                                            />
                                        </td>
                                    </tr>
                                ))}
                                <tr>
                                    <td className="label-cell" style={{ verticalAlign: 'top', height: '60px' }}>Additional Comments</td>
                                    <td className="input-cell" style={{ height: '60px' }}>
                                        <textarea id="hoursAdditionalComments" className="table-input" style={{ resize: 'none' }} value={formData.hoursAdditionalComments} onChange={handleChange} readOnly={isReadOnly}></textarea>
                                    </td>
                                </tr>
                            </tbody>
                        </table>

                        <div style={{ marginTop: '30px', fontWeight: 'bold', textAlign: 'center' }}>
                            Thank you for your assistance!
                        </div>

                    </div>
                    {/* Action Buttons moved outside the paper */}
                    <div style={{
                        width: "210mm",
                        marginTop: '20px',
                        padding: '20px',
                        background: '#fff',
                        borderRadius: '8px',
                        display: 'flex',
                        justifyContent: 'center',
                        gap: '15px',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                    }}>
                        {mode === "CREATE" && (
                            <button
                                className="btn btn-success"
                                onClick={handleCreate}
                                disabled={isLoading || !serialNumber || isFormValuesEmpty()}
                                style={{
                                    padding: '12px 40px',
                                    fontSize: '16px',
                                    fontWeight: 'bold',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}
                            >
                                {isLoading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                        Submitting...
                                    </>
                                ) : (
                                    <>Submit Work Order</>
                                )}
                            </button>
                        )}
                        {mode === "VIEW" && (
                            <>
                                <button
                                    className="btn btn-info"
                                    onClick={handleDownloadPDF}
                                    disabled={isDownloading}
                                    style={{
                                        padding: '12px 30px',
                                        fontSize: '16px',
                                        fontWeight: 'bold',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}
                                >
                                    {isDownloading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                            Downloading...
                                        </>
                                    ) : (
                                        <>Download PDF</>
                                    )}
                                </button>
                                <button
                                    className="btn btn-warning"
                                    onClick={() => setMode("EDIT")}
                                    style={{
                                        padding: '12px 30px',
                                        fontSize: '16px',
                                        fontWeight: 'bold',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}
                                >
                                    Edit
                                </button>
                                <button
                                    className="btn btn-danger"
                                    onClick={handleDelete}
                                    disabled={isLoading}
                                    style={{
                                        padding: '12px 30px',
                                        fontSize: '16px',
                                        fontWeight: 'bold',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}
                                >
                                    Delete
                                </button>
                            </>
                        )}
                        {mode === "EDIT" && (
                            <>
                                <button
                                    className="btn btn-primary"
                                    onClick={handleUpdate}
                                    disabled={isLoading || isFormValuesEmpty()}
                                    style={{
                                        padding: '12px 30px',
                                        fontSize: '16px',
                                        fontWeight: 'bold',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}
                                >
                                    {isLoading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                            Updating...
                                        </>
                                    ) : (
                                        <>Update</>
                                    )}
                                </button>
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => {
                                        if (orgIdFromState) {
                                            navigate("/organizations/manage-organizations");
                                        } else {
                                            setMode("VIEW");
                                        }
                                    }}
                                    style={{
                                        padding: '12px 30px',
                                        fontSize: '16px',
                                        fontWeight: 'bold'
                                    }}
                                >
                                    Cancel
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div >
    );
};

export default WorkOrderForm;