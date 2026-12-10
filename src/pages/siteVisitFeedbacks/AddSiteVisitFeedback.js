import { useState, useEffect } from "react";
import DataService from "../../services/data.service";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { DatePicker } from "@mui/x-date-pickers";
import { TextField, Autocomplete } from "@mui/material";
import dayjs from "dayjs";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { Spinner } from "react-bootstrap";

const AddSiteVisitFeedback = ({
  setAddSiteVisitPopup,
  getList,
  initialClientId = null,
  initialSiteId = null,
  initialVisitDate = null,
}) => {
  const [selectedSite, setSelectedSite] = useState(initialSiteId || null);
  const [sites, setSites] = useState([]);
  const [allClients, setAllClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(initialClientId || null);
  const [btnLoading, setBtnLoading] = useState(false);
  const [visitDate, setVisitDate] = useState(
    initialVisitDate ? dayjs(initialVisitDate) : null
  );
  const [visitorName, setVisitorName] = useState("");
  const [feedback, setFeedback] = useState("");

  const getSitesById = (id) => {
    if (id) {
      DataService.getSitesByClientId(id)
        .then((data) => {
          setSites(data?.data?.data || []);
        })
        .catch((error) => {
          toast.error("Failed to fetch Site Details");
          console.error("Failed to fetch site details", error);
        });
    }
  };

  const getAllClients = () => {
    DataService.getClients()
      .then((data) => {
        setAllClients(data?.data?.data || []);
      })
      .catch((error) => {
        toast.error("Failed to fetch Client Details");
        console.error("Failed to fetch client details", error);
      });
  };

  useEffect(() => {
    getAllClients();
    if (initialClientId) {
      getSitesById(initialClientId);
    }
  }, [initialClientId]);

  const handleSubmit = () => {
    if (!selectedClient) return toast.error("Please select a client.");
    if (!selectedSite) return toast.error("Please select a site.");
    if (!visitDate) return toast.error("Please select a visit date.");
    if (!visitorName.trim()) return toast.error("Please enter visitor name.");
    if (!feedback.trim()) return toast.error("Please enter feedback.");

    const dayName = dayjs(visitDate).format("dddd");
    const formattedDate = dayjs(visitDate).format("YYYY-MM-DD HH:mm");

    const payload = {
      clientId: selectedClient,
      siteId: selectedSite,
      visitDay: dayName,
      visitDate: formattedDate,
      visitorName,
      feedback,
    };

    setBtnLoading(true);

    DataService.createSiteVisitFeedback(payload)
      .then(() => {
        toast.success("Site visit feedback added successfully!");
        if (getList) getList();
        setAddSiteVisitPopup(false);
      })
      .catch((error) => {
        const resMessage =
          error.response?.data?.message || error.message || error.toString();
        toast.error(resMessage);
      })
      .finally(() => setBtnLoading(false));
  };

  return (
    <div className="popupOuter">
      <div className="popupInner" data-aos="zoom-in">
        <i
          className="fas fa-times"
          onClick={() => setAddSiteVisitPopup(false)}
        />
        <div className="popupScroller" style={{ paddingRight: "10px" }}>
          <div className="popupHeader">
            <h3>Add Site Visit Feedback</h3>
          </div>

          <div className="popupBody py-4">
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <div className="container">
                <div className="row g-3 mb-3">
                  <div className="col-sm-6">
                    <Autocomplete
                      options={allClients}
                      getOptionLabel={(option) => option?.companyName || ""}
                      value={
                        allClients?.find(
                          (option) => option?._id === selectedClient
                        ) || null
                      }
                      size="small"
                      sx={{ width: "100%", background: "#fff" }}
                      onChange={(event, newValue) => {
                        setSelectedClient(newValue?._id || "");
                        setSelectedSite(null);
                        getSitesById(newValue?._id);
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Select Client*"
                          variant="outlined"
                        />
                      )}
                    />
                  </div>

                  <div className="col-sm-6">
                    <Autocomplete
                      options={sites}
                      disabled={!selectedClient || sites?.length < 1}
                      getOptionLabel={(option) => option?.siteName || ""}
                      value={
                        sites?.find((option) => option?._id === selectedSite) ||
                        null
                      }
                      size="small"
                      sx={{ width: "100%", background: "#fff" }}
                      onChange={(event, newValue) => {
                        setSelectedSite(newValue?._id || "");
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Select Site*"
                          variant="outlined"
                        />
                      )}
                    />
                  </div>
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-sm-6">
                    <DatePicker
                      label="Visit Date"
                      value={visitDate}
                      disableFuture
                      onChange={setVisitDate}
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          size: "small",
                        },
                      }}
                    />
                  </div>

                  <div className="col-sm-6">
                    <TextField
                      label="Visitor Name*"
                      value={visitorName}
                      onChange={(e) => setVisitorName(e.target.value)}
                      fullWidth
                      size="small"
                    />
                  </div>
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-sm-12">
                    <TextField
                      label="Feedback*"
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      fullWidth
                      multiline
                      minRows={3}
                      variant="outlined"
                      size="small"
                    />
                  </div>
                </div>
              </div>
            </LocalizationProvider>
          </div>
        </div>

        <div className="popupFooter">
          <button
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={btnLoading}
          >
            {btnLoading ? <Spinner /> : "Submit"}
          </button>
          <button
            className="btn btn-danger"
            onClick={() => setAddSiteVisitPopup(false)}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddSiteVisitFeedback;
