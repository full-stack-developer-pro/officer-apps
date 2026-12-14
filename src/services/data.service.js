import axios from "axios";
import AuthService from "../services/auth.service";
import COUNTRIES from "../constants/countries";

// const API_URL = "http://localhost:8000/";

const API_URL =
  process.env.NODE_ENV != "production"
    ? "https://sbg.ingenioushitech.com/"
    : "https://sbg.ingenioushitech.com/";

axios.interceptors.request.use(function (config) {
  const token = AuthService.getCurrentUserTokken();
  if (token) {
    config.headers.Authorization = "Bearer " + token;
  }
  return config;
});

axios.interceptors.response.use(
  function (response) {
    return response;
  },
  function (error) {
    if (error.response && error.response.status === 401) {
      localStorage.clear();
      window.location.replace("/");
    }
    return Promise.reject(error);
  },
);
const forgetUserName = (data) => {
  return axios.post(API_URL + "api/admin/forgot-username", data);
};
const forgetUserPassword = (data) => {
  return axios.post(API_URL + "api/admin/forgot-password", data);
};
const addNewPassword = (data) => {
  return axios.put(API_URL + "api/admin/reset-password", data);
};
const getProfileById = (id) => {
  return axios.get(API_URL + "api/admin/get/" + id);
};

const addClient = (data) => {
  return axios.post(API_URL + "api/client/add", data);
};

const getClients = (filters = {}) => {
  let url = `${API_URL}api/client/getAll`;
  const params = [];
  if (typeof filters.isTemp === "boolean") {
    params.push(`isTemporary=${filters.isTemp}`);
  }
  if (typeof filters.isActive === "boolean") {
    params.push(`isActive=${filters.isActive}`);
  }

  if (typeof filters.isVisited === "boolean") {
    params.push(`isVisited=${filters.isVisited}`);
  }
  if (params.length > 0) {
    url += `?${params.join("&")}`;
  }
  return axios.get(url);
};

const getSingleClient = (id) => {
  return axios.get(API_URL + "api/client/get/" + id);
};
const updateClient = (id, data) => {
  return axios.put(API_URL + `api/client/update/${id}`, data);
};

const deleteClient = (id) => {
  return axios.delete(API_URL + `api/client/delete/${id}`);
};
const addClientUser = (data) => {
  return axios.post(API_URL + "api/client-user/add", data);
};
// const getClientsUsers = () => {
//   return axios.get(API_URL + "api/client-user/getAll?role=clientUser");
// };
const getClientsUsersById = (id) => {
  return axios.get(
    `${API_URL}api/client-user/getByClientId/${id}?role=clientUser`,
  );
};

const getClientsUserSingle = (id) => {
  return axios.get(`${API_URL}api/client-user/get/${id}`);
};
const updateClientUser = (id, data) => {
  return axios.put(API_URL + `api/client-user/update/${id}`, data);
};
const updateClientUserPassword = (id, data) => {
  return axios.put(API_URL + `api/client-user/changePassword/${id}`, data);
};
const deleteClientUser = (id) => {
  return axios.delete(API_URL + "api/client-user/delete/" + id);
};

const addSiteUser = (data) => {
  return axios.post(API_URL + "api/site-user/add", data);
};
const getSitesUsersById = (id) => {
  return axios.get(`${API_URL}api/site-user/getByClientId/${id}?role=siteUser`);
};
const getSiteUserSingle = (id) => {
  return axios.get(`${API_URL}api/site-user/get/${id}`);
};
const updateSiteUser = (id, data) => {
  return axios.put(API_URL + `api/site-user/update/${id}`, data);
};
const updateSiteUserPassword = (id, data) => {
  return axios.put(API_URL + `api/site-user/changePassword/${id}`, data);
};
const deleteSiteUser = (id) => {
  return axios.delete(API_URL + "api/site-user/delete/" + id);
};
const addSites = (data) => {
  return axios.post(API_URL + "api/site/add", data);
};
const getLoaction = () => {
  return axios.get(API_URL + "api/site/getMaps?radius=50&location=mohali");
};

const getSites = (filters = {}) => {
  let url = `${API_URL}api/site/getAll`;

  const params = [];

  if (typeof filters.isTemp === "boolean") {
    params.push(`isTemporary=${filters.isTemp}`);
  }

  if (typeof filters.isActive === "boolean") {
    params.push(`isActive=${filters.isActive}`);
  }

  if (typeof filters.isVisited === "boolean") {
    params.push(`isVisited=${filters.isVisited}`);
  }

  if (params.length > 0) {
    url += `?${params.join("&")}`;
  }

  return axios.get(url);
};

const getSitesById = (id) => {
  return axios.get(API_URL + "api/site/get/" + id);
};

const getAvailableSitePosts = (siteId, nearMinutes = 30) => {
  return axios.get(`${API_URL}api/site/posts/${siteId}`, {
    params: { nearMinutes },
  });
};

const getSiteScheduleCoverage = (siteId, params = {}) => {
  return axios.get(`${API_URL}api/site/schedule-coverage/${siteId}`, {
    params,
  });
};
const updateSitesById = (id, data) => {
  return axios.put(API_URL + "api/site/update/" + id, data);
};
const deleteSites = (id) => {
  return axios.delete(API_URL + "api/site/delete/" + id);
};

const addIncidentCheck = (data) => {
  return axios.post(API_URL + "api/incedent-checklist/add", data);
};

const getIncidentCheckList = () => {
  return axios.get(API_URL + "api/incedent-checklist/getAll");
};
const getIncidentCheckListBySiteId = (id) => {
  return axios.get(API_URL + "api/incedent-checklist/getBySiteId/" + id);
};
const getIncidentCheckListById = (id) => {
  return axios.get(API_URL + "api/incedent-checklist/get/" + id);
};
const updateIncidentCheckList = (id, data) => {
  return axios.put(API_URL + "api/incedent-checklist/update/" + id, data);
};
const deleteIncidentCheckList = (id) => {
  return axios.delete(API_URL + "api/incedent-checklist/delete/" + id);
};

const addcheckInOutCode = (data) => {
  return axios.post(API_URL + "api/checkInOutCode/add", data);
};
const getcheckInOutCode = (id) => {
  return axios.get(API_URL + "api/checkInOutCode/getAll/" + id);
};
const getcheckInOutCodeById = (id) => {
  return axios.get(API_URL + "api/checkInOutCode/get/" + id);
};
const updatecheckInOutCode = (id, data) => {
  return axios.put(API_URL + "api/checkInOutCode/update/" + id, data);
};
const deleteCheckInOutCode = (id) => {
  return axios.delete(API_URL + "api/checkInOutCode/delete/" + id);
};
const downloadPdfCheckIn = (id) => {
  return axios.post(API_URL + "api/checkInOutCode/download-pdf/" + id);
};
const downloadPdfTourStop = (id) => {
  return axios.post(API_URL + "api/siteTourStop/download-pdf/" + id);
};
const getOfficers = (filters = {}) => {
  const params = new URLSearchParams();

  if (filters.role) {
    params.append("role", filters.role);
  } else {
    params.append("role", "officer");
  }

  if (typeof filters.isTemp === "boolean") {
    params.append("isPermanent", (!filters.isTemp).toString());
  }

  if (typeof filters.isActive === "boolean") {
    params.append("isActive", filters.isActive.toString());
  }

  if (filters.organizationGroup) {
    params.append("organizationGroup", filters.organizationGroup);
  }

  // Handle dropdown / pagination / signatures
  if (filters.dropdown) {
    params.append("dropdown", "true");
  }

  if (filters.signatures) {
    params.append("signatures", "true");
  }

  if (filters.page) {
    params.append("page", filters.page.toString());
  }

  if (filters.limit) {
    params.append("limit", filters.limit.toString());
  }

  if (filters.search && typeof filters.search === "string" && filters.search.trim()) {
    params.append("search", filters.search.trim());
  }

  return axios.get(`${API_URL}api/officer/getAll?${params.toString()}`);
};

const getCcrs = (adminId) => {
  return axios.get(API_URL + "api/officer/getCCR/" + adminId + "?role=CCR");
};
const getOfficersById = (id) => {
  return axios.get(API_URL + "api/officer/get/" + id);
};
const getSiteByOfficerId = (officerId) => {
  return axios.get(API_URL + "api/site/officer/" + officerId);
};
const Createschedule = (data) => {
  return axios.post(API_URL + "api/schedule/create", data);
};
const Getschedule = (start, end) => {
  let url = `${API_URL}api/schedule/getAll`;
  if (start && end) {
    url += `?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`;
  }
  return axios.get(url);
};
const CreateOfficer = (data) => {
  return axios.post(API_URL + "api/officer/create", data);
};
const officerFilter = (data) => {
  return axios.post(API_URL + "api/daily-activity-report/filter", data);
};
const incidentFilter = (data) => {
  return axios.post(API_URL + "api/incedent-report/filter", data);
};
const maintenanceFilter = (data) => {
  return axios.post(API_URL + "api/maintenance-report/filter", data);
};
const parkingFilter = (data) => {
  return axios.post(API_URL + "api/parking-violation/filter", data);
};
const passOnFilter = (data) => {
  return axios.post(API_URL + "api/passOnLogWrite/filter", data);
};
const truckFilter = (data) => {
  return axios.post(API_URL + "api/truckCheckIn/filter", data);
};
const visitorFilter = (data) => {
  return axios.post(API_URL + "api/visitor/filter", data);
};
const tempFilter = (data) => {
  return axios.post(API_URL + "api/temperatureLog/filter", data);
};
const updateOfficerById = (id, data) => {
  return axios.put(API_URL + "api/officer/update/" + id, data);
};
const ChangeOfficerPass = (id, data) => {
  return axios.put(API_URL + "api/officer/change-password/" + id, data);
};

const officerForgotPassword = (data) => {
  return axios.post(API_URL + "api/officer/forgot-password", data);
};

const officerVerifyOtp = (data) => {
  return axios.post(API_URL + "api/officer/verify-otp", data);
};

const addEquipmentType = (data) => {
  return axios.post(API_URL + "api/type/add", data);
};
const getEquipmentType = () => {
  return axios.get(`${API_URL}api/type/getAll?category=Equipment`);
};
const getEquipmentTypeById = (id) => {
  return axios.get(API_URL + "api/type/get/" + id);
};
const updateEquipmentType = (id, data) => {
  return axios.put(API_URL + "api/type/update/" + id, data);
};
const deleteEquipmentType = (id) => {
  return axios.delete(API_URL + `api/type/delete/${id}`);
};
const handleAddEquipmentLists = (data) => {
  return axios.post(API_URL + "api/type-list/create", data);
};
const getEquipmentLists = () => {
  return axios.get(`${API_URL}api/type-list/getAll?category=Equipment`);
};
const getEquipmentListById = (id) => {
  return axios.get(API_URL + "api/type-list/get/" + id);
};

const updateEquipmentList = (id, data) => {
  return axios.put(API_URL + "api/type-list/update/" + id, data);
};
const deleteEquipmentList = (id) => {
  return axios.delete(API_URL + `api/type-list/delete/${id}`);
};

const addTypeAssignment = (data) => {
  return axios.post(API_URL + "api/types-assignment/create", data);
};
const getTypeAssignmentById = (id) => {
  return axios.get(API_URL + "api/types-assignment/get/" + id);
};
const handleAddAssignSites = (data) => {
  return axios.post(API_URL + "api/site-assignment/create", data);
};

const getEquipmentAssignSitesById = (id) => {
  return axios.get(API_URL + "api/site-assignment/get/" + id);
};
const getIncidentType = () => {
  return axios.get(`${API_URL}api/type/getAll?category=Incident`);
};
const getIncidentLists = () => {
  return axios.get(`${API_URL}api/type-list/getAll?category=Incident`);
};
const getMaintenanceType = () => {
  return axios.get(`${API_URL}api/type/getAll?category=Maintenance`);
};
const getMaintenanceLists = () => {
  return axios.get(`${API_URL}api/type-list/getAll?category=Maintenance`);
};
const getObservationType = () => {
  return axios.get(`${API_URL}api/type/getAll?category=Observation`);
};
const getObservationLists = () => {
  return axios.get(`${API_URL}api/type-list/getAll?category=Observation`);
};
const getParkingViolationType = () => {
  return axios.get(`${API_URL}api/type/getAll?category=Parking_Violation`);
};
const getParkingViolationLists = () => {
  return axios.get(`${API_URL}api/type-list/getAll?category=Parking_Violation`);
};
const getVisitorIdTypeType = () => {
  return axios.get(`${API_URL}api/type/getAll?category=Visitor_ID`);
};
const getVisitorIdTypeLists = () => {
  return axios.get(`${API_URL}api/type-list/getAll?category=Visitor_ID`);
};
const getfieldInspection = () => {
  return axios.get(`${API_URL}api/field-inspection/getAll`);
};
const fieldInspectionFilter = (data) => {
  return axios.post(API_URL + "api/field-inspection/filter", data);
};
// const getfieldInspectionById = (id) => {
//   return axios.get(`${API_URL}api/field-inspection/get/${id}`);
// };
const getDailyActivityReport = (params = {}) => {
  return axios.get(`${API_URL}api/daily-activity-report/getAll`, { params });
};

const getDailyActivityReportById = (id) => {
  return axios.get(`${API_URL}api/daily-activity-report/get/${id}`);
};
const updateDailyActivityReport = (id, data) => {
  return axios.put(API_URL + "api/daily-activity-report/update/" + id, data);
};

const deleteDailyActivity = (id) => {
  return axios.delete(API_URL + "api/daily-activity-report/delete/" + id);
};
const deletedailyActivityImage = (id, imageId) => {
  return axios.delete(
    API_URL + `api/daily-activity-report/remove/${id}/${imageId}`,
  );
};

const getSupervisorOfficer = () => {
  return axios.get(
    `${API_URL}api/officer/getSupervisor?role=officer&isSupervisor=true`,
  );
};
const addTourStops = (data) => {
  return axios.post(API_URL + "api/siteTourStop/create", data);
};

const getTourStops = (id) => {
  return axios.get(API_URL + "api/siteTourStop/getAll/" + id);
};
const getTourStopsById = (id) => {
  return axios.get(API_URL + "api/siteTourStop/get/" + id);
};

const updateTourStops = (id, data) => {
  return axios.put(API_URL + "api/siteTourStop/update/" + id, data);
};

const deleteTourStop = (id) => {
  return axios.delete(API_URL + `api/siteTourStop/delete/${id}`);
};

const addPolicyManualList = (data) => {
  return axios.post(API_URL + "api/policy-manual/add", data);
};
const getPolicyManual = () => {
  return axios.get(API_URL + "api/policy-manual/getAll");
};
const getPolicyManualById = (id) => {
  return axios.get(API_URL + "api/policy-manual/get/" + id);
};
const updatePolicyManual = (id, data) => {
  return axios.put(API_URL + "api/policy-manual/update/" + id, data);
};
const deletePolicyManual = (id) => {
  return axios.delete(API_URL + `api/policy-manual/delete/${id}`);
};
const addCategory = (data) => {
  return axios.post(API_URL + "api/category/add", data);
};

const getCategory = () => {
  return axios.get(API_URL + "api/category/getAll?type=0");
};
const getCategoryById = (id) => {
  return axios.get(API_URL + "api/category/get/" + id);
};
const updateCategory = (id, data) => {
  return axios.put(API_URL + "api/category/update/" + id, data);
};
const deleteCategory = (id) => {
  return axios.delete(API_URL + "api/category/delete/" + id);
};
const getSubCategory = () => {
  return axios.get(API_URL + "api/category/getAll?type=1");
};
const updatePostOrder = (id, data) => {
  return axios.put(API_URL + "api/postOrder/add/" + id, data);
};

const addComment = (data) => {
  return axios.post(API_URL + "api/comment/add", data);
};
const sendEmail = (id) => {
  return axios.post(API_URL + "api/daily-activity-report/send-mail/" + id);
};
const getAllComment = () => {
  return axios.get(API_URL + "api/comment/get?type=0");
};
const getAllCommentById = (id, num) => {
  return axios.get(API_URL + "api/comment/get/" + id + "?type=" + num);
};
const getFieldInspection = () => {
  return axios.get(API_URL + "api/field-inspection/getAll");
};
const getFieldInspectionById = (id, lat, long) => {
  return axios.get(
    `${API_URL}api/field-inspection/get/${id}?openedLatitude=${lat}&openedLongitude=${long}`,
  );
};
const updateFieldInspection = (id, data) => {
  return axios.put(API_URL + "api/field-inspection/update/" + id, data);
};
const deleteFieldInspection = (id) => {
  return axios.delete(API_URL + "api/field-inspection/delete/" + id);
};

const getIncedentReport = () => {
  return axios.get(API_URL + "api/incedent-report/getAll");
};

const getIncedentReportById = (id) => {
  return axios.get(API_URL + "api/incedent-report/get/" + id);
};

const getAllCommentIncident = () => {
  return axios.get(API_URL + "api/comment/get?type=1");
};

const updateIncedenReportr = (id, data) => {
  return axios.put(API_URL + "api/incedent-report/update/" + id, data);
};

const deleteIncedentReport = (id) => {
  return axios.delete(API_URL + `api/incedent-report/delete/${id}`);
};

const deleteIncedentReportImage = (id, imageId) => {
  return axios.delete(
    API_URL + `api/incedent-report/file/remove/${id}/${imageId}`,
  );
};

const getMaintenancetReport = () => {
  return axios.get(API_URL + "api/maintenance-report/getAll");
};

const getMaintenancetReportById = (id) => {
  return axios.get(API_URL + "api/maintenance-report/get/" + id);
};
const deletetMaintenancetReport = (id) => {
  return axios.delete(API_URL + `api/maintenance-report/delete/${id}`);
};
const updateMaintenanceReport = (id, data) => {
  return axios.put(API_URL + "api/maintenance-report/update/" + id, data);
};

const deleteMaintenanceReportImage = (id, imageId) => {
  return axios.delete(
    API_URL + `api/maintenance-report/file/remove/${id}/${imageId}`,
  );
};

const getAllCommentMaintenance = () => {
  return axios.get(API_URL + "api/comment/get?type=2");
};

const getParkingtReport = () => {
  return axios.get(API_URL + "api/parking-violation/getAll");
};

const getParkingtReportById = (id) => {
  return axios.get(API_URL + "api/parking-violation/get/" + id);
};
const getAllCommentParkingViolation = () => {
  return axios.get(API_URL + "api/comment/get?type=3");
};
const updatParkingViolation = (id, data) => {
  return axios.put(API_URL + "api/parking-violation/update/" + id, data);
};

const deletParkingReportImage = (id, imageId) => {
  return axios.delete(
    API_URL + `api/parking-violation/file/remove/${id}/${imageId}`,
  );
};

const deletParkingReport = (id) => {
  return axios.delete(API_URL + `api/parking-violation/delete/${id}`);
};

const getPassOnLog = () => {
  return axios.get(API_URL + "api/passOnLogWrite/getAll");
};
const getPassOnLogById = (id) => {
  return axios.get(API_URL + "api/passOnLogWrite/get/" + id);
};
const updatPassOnLog = (id, data) => {
  return axios.put(API_URL + "api/passOnLogWrite/update/" + id, data);
};
const deletPassOnLogImage = (id, imageId) => {
  return axios.delete(
    API_URL + `api/passOnLogWrite/remove-file/${id}/${imageId}`,
  );
};
const deletPassOnLog = (id) => {
  return axios.delete(API_URL + `api/passOnLogWrite/delete/${id}`);
};
const getTruckCheckIn = () => {
  return axios.get(API_URL + "api/truckCheckIn/getAll");
};

const getTruckCheckInById = (id) => {
  return axios.get(API_URL + "api/truckCheckIn/get/" + id);
};
const getAllCommentTruckLog = () => {
  return axios.get(API_URL + "api/comment/get?type=6");
};

const deleteTruckCheckIn = (id) => {
  return axios.delete(API_URL + `api/truckCheckIn/delete/${id}`);
};
const updateTruckCheckIn = (id, data) => {
  return axios.put(API_URL + "api/truckCheckIn/update/" + id, data);
};
const deleteTruckCheckInImage = (id, imageId) => {
  return axios.delete(
    API_URL + `api/truckCheckIn/remove-file/${id}/${imageId}`,
  );
};
const getVisitorLog = () => {
  return axios.get(API_URL + "api/visitor/getAll");
};
const getVisitorLogById = (id) => {
  return axios.get(API_URL + "api/visitor/get/" + id);
};
const updateVisitorUpdate = (id, data) => {
  return axios.put(API_URL + "api/visitor/update/" + id, data);
};
const deleteVisitorReport = (id) => {
  return axios.delete(API_URL + `api/visitor/delete/${id}`);
};

const deleteVisitorReportImage = (id, imageId) => {
  return axios.delete(API_URL + `api/visitor/remove-file/${id}/${imageId}`);
};
const getAllCommentVisitor = () => {
  return axios.get(API_URL + "api/comment/get?type=5");
};
const getTemperatureLog = () => {
  return axios.get(API_URL + "api/temperatureLog/getAll");
};
const getSosLog = () => {
  return axios.get(API_URL + "api/sos/getAll");
};
const getTemperatureLogById = (id) => {
  return axios.get(API_URL + "api/temperatureLog/get/" + id);
};
const deleteTemperatureLog = (id) => {
  return axios.delete(API_URL + `api/temperatureLog/delete/${id}`);
};
const updateTemperatureLog = (id, data) => {
  return axios.put(API_URL + "api/temperatureLog/update/" + id, data);
};

const deleteTemperatureLogImage = (id, imageId) => {
  return axios.delete(
    API_URL + `api/temperatureLog/remove-file/${id}/${imageId}`,
  );
};
const getAllCommentTemperatureLog = () => {
  return axios.get(API_URL + "api/comment/get?type=4");
};
const downloadFieldReports = () => {
  return axios.post(API_URL + "api/field-inspection/download");
};
const addIncidentReport = (data) => {
  return axios.post(API_URL + "api/incedent-report/add", data);
};
const getSitesByClientId = (id) => {
  return axios.get(API_URL + "api/site/getByClientId/" + id);
};
const getSosById = (id) => {
  return axios.get(API_URL + "api/sos/get/" + id);
};
const updateSosLog = (id, data) => {
  return axios.put(API_URL + "api/sos/update/" + id, data);
};
const sosFilter = (data) => {
  return axios.post(API_URL + "api/sos/filter", data);
};
const getVacationsList = (page, limit, officerId, fromDate, toDate) => {
  const params = new URLSearchParams();
  if (typeof page === "object" && page !== null) {
    Object.keys(page).forEach((key) => {
      if (page[key] !== undefined && page[key] !== null && page[key] !== "") {
        params.append(key, page[key]);
      }
    });
  } else {
    if (page) params.append("page", page);
    if (limit) params.append("limit", limit);
    if (officerId) params.append("officerId", officerId);
    if (fromDate) params.append("fromDate", fromDate);
    if (toDate) params.append("toDate", toDate);
  }
  const queryString = params.toString();
  return axios.get(API_URL + `api/vacation/getAll${queryString ? `?${queryString}` : ""}`);
};
const getVacationRequestById = (id) => {
  return axios.get(API_URL + "api/vacation/get/" + id);
};
const updateVacation = (id, data) => {
  return axios.put(API_URL + "api/vacation/update/" + id, data);
};
const deleteVacation = (id) => {
  return axios.delete(API_URL + "api/vacation/delete/" + id);
};
const addVacation = (data) => {
  return axios.post(API_URL + "api/vacation/add", data);
};
const downloadVacationFile = () => {
  return axios.get(API_URL + "api/vacation/download", {
    responseType: "blob",
  });
};
const getSchedulesByVacationId = (vacationId) => {
  return axios.get(API_URL + "api/schedule/getByVacationId/" + vacationId);
};
const trainingSubmit = (data) => {
  return axios.post(API_URL + "api/training-session/create", data);
};
const filterIncident = (data) => {
  return axios.post(API_URL + "api/incedent-report/analysis", data);
};
const getCheckInOutLog = () => {
  return axios.get(API_URL + "api/scan/getAll");
};
const checkInOutFilter = (data) => {
  return axios.post(API_URL + "api/scan/checkInOut/filter", data);
};
const updateAdmin = (id, data) => {
  return axios.put(API_URL + "api/admin/update/company-info/" + id, data);
};
const getAdminData = (id) => {
  return axios.get(API_URL + "api/admin/get/" + id);
};
const timeClockSummary = (page = 1, limit = 15) => {
  return axios.get(
    API_URL + `api/clockInOut/getAll?page=${page}&limit=${limit}`,
  );
};
const trackFilter = (data) => {
  return axios.post(API_URL + "api/clockInOut/filter", data);
};
const deleteClockSummary = (id) => {
  return axios.delete(API_URL + `api/clockInOut/delete/${id}`);
};
const addClockSummary = (data) => {
  return axios.post(API_URL + "api/clockInOut/add", data);
};
const updateClockSummary = (id, data) => {
  return axios.put(API_URL + "api/clockInOut/update/" + id, data);
};
const payrollFilter = (data) => {
  return axios.post(API_URL + "api/clockInOut/officers-filter", data);
};
const singlePayroll = (id) => {
  return axios.get(API_URL + "api/clockInOut/get-data/" + id);
};
const siteActivityFilter = (data) => {
  return axios.post(API_URL + "api/admin/site-activity", data);
};
const getCountries = () => {
  return Promise.resolve({ data: COUNTRIES });
};
const getTourStopScans = (params = {}) => {
  return axios.get(API_URL + "api/tour-stop-scan/getAll", { params });
};
const getToolDetails = () => {
  return axios.get(API_URL + "api/tool/getAll");
};
const addNewTool = (data) => {
  return axios.post(API_URL + "api/tool/add", data);
};
const deleteTool = (id) => {
  return axios.delete(API_URL + `api/tool/delete/${id}`);
};
const updateTool = (id, data) => {
  return axios.put(API_URL + "api/tool/update/" + id, data);
};
const Getfilterschedule = (sId, oId, shiftType, start, end) => {
  let url = `${API_URL}api/schedule/filter?siteId=${sId || ""}&officerId=${oId || ""}`;
  if (shiftType) url += `&shiftType=${shiftType}`;
  if (start && end) {
    url += `&start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`;
  }
  return axios.get(url);
};
const getAllTimeSheets = () => {
  return axios.get(API_URL + "api/time-sheet/getAll");
};
const deletSheetById = (id) => {
  return axios.delete(API_URL + `api/time-sheet/delete/${id}`);
};
const updateSheetById = (id, data) => {
  return axios.put(API_URL + `api/time-sheet/update/${id}`, data);
};
const getScheduleByUserId = (officerId, siteId) => {
  return axios.get(
    API_URL +
    `api/schedule/getByUserId/${officerId}?last7days=true&siteId=${siteId}`,
  );
};
const getChekoutAlerts = (page, limit) => {
  let url = API_URL + "api/clockInOut/get-location-alerts";
  if (page !== undefined && limit !== undefined) {
    url += `?page=${page}&limit=${limit}`;
  }
  return axios.get(url);
};
const getSiteVisitsFeedback = () => {
  return axios.get(API_URL + "api/site-visit/get");
};
const createSiteVisitFeedback = (data) => {
  return axios.post(API_URL + "api/site-visit/create", data);
};
const getTimeSheet = (startDate, endDate, userId) => {
  return axios.get(
    `${API_URL}api/time-sheet/getAll?startDate=${startDate}&endDate=${endDate}&userId=${userId}`,
  );
};
const updateSchedule = (id, payload) => {
  return axios.put(`${API_URL}api/schedule/update/${id}`, payload);
};

const editSchedule = (id, payload) => {
  return axios.put(`${API_URL}api/schedule/edit/${id}`, payload);
};

const updateScheduleSlots = (payload) => {
  return axios.put(`${API_URL}api/schedule/updateSlots`, payload);
};

const deleteSchedule = (id) => {
  return axios.delete(`${API_URL}api/schedule/delete/${id}`);
};

const getScheduleById = (id) => {
  return axios.get(`${API_URL}api/schedule/${id}`);
};
const getStatistics = () => {
  return axios.get(API_URL + "api/admin/get-statistics");
};
const deleteOfficer = (id) => {
  return axios.delete(API_URL + "api/officer/delete/" + id);
};
const fireOfficer = (data) => {
  return axios.post(API_URL + "api/officer/fire", data);
};
const filterDates = (data) => {
  return axios.post(API_URL + "api/schedule/filter-dates", data);
};
const getNotifications = (page = 1, limit = 10) => {
  return axios.get(API_URL + `api/admin/get-notifications?page=${page}&limit=${limit}`);
};
const updateNotification = (id) => {
  return axios.put(API_URL + `api/admin/update-notification/${id}`);
};
const getCallOffSchedules = (paramsOrPage, limit) => {
  let url = `${API_URL}api/schedule/call-off`;
  const queryParams = new URLSearchParams();

  if (typeof paramsOrPage === "object" && paramsOrPage !== null) {
    const { page = 1, limit = 10, search } = paramsOrPage;
    if (page !== undefined && page !== null) queryParams.append("page", page);
    if (limit !== undefined && limit !== null) queryParams.append("limit", limit);
    if (search !== undefined && search !== "") queryParams.append("search", search);
  } else if (paramsOrPage !== undefined && paramsOrPage !== null) {
    queryParams.append("page", paramsOrPage);
    if (limit !== undefined && limit !== null) {
      queryParams.append("limit", limit);
    }
  }

  const queryString = queryParams.toString();
  if (queryString) {
    url += `?${queryString}`;
  }
  return axios.get(url);
};

const getChatHistory = (from, to) => {
  return axios.get(`${API_URL}api/chat/get?from=${from}&to=${to}`);
};

const createWorkOrder = (data) => {
  return axios.post(API_URL + "api/workorder", data);
};
const getAllWorkOrders = () => {
  return axios.get(API_URL + "api/workorder");
};
const getWorkOrderBySerial = (serialNumber) => {
  return axios.get(API_URL + "api/workorder/serial/" + serialNumber);
};
const getWorkOrderById = (id) => {
  return axios.get(API_URL + "api/workorder/" + id);
};
const updateWorkOrder = (id, data) => {
  return axios.put(API_URL + "api/workorder/" + id, data);
};
const deleteWorkOrder = (id) => {
  return axios.delete(API_URL + "api/workorder/" + id);
};
const getWorkOrderByOrganizationId = (organizationId) => {
  return axios.get(API_URL + "api/workorder/organization/" + organizationId);
};
const getAllWorkOrderStatuses = () => {
  return axios.get(API_URL + "api/workorder/all/status");
};
const getTimeSheetFiles = (userId) => {
  return axios.get(`${API_URL}api/time-sheet/files/${userId}`);
};
const uploadChatFile = (data) => {
  return axios.post(API_URL + "api/chat/file-send", data);
};
const getFiredOfficers = () => {
  return axios.get(API_URL + "api/officer/fired");
};
const getFiredHistory = (officerId) => {
  return axios.get(API_URL + "api/officer/fired-history/" + officerId);
};
const rehireOfficer = (data) => {
  return axios.post(API_URL + "api/officer/rehire", data);
};
const getOfficerWithSchedules = () => {
  return axios.get(API_URL + "api/officer/with-schedules");
};
const getHourlyReportsBySiteId = (siteId, officerId) => {
  return axios.get(API_URL + `api/hourly-report/get/${siteId}/${officerId}`);
};

const updateFCMToken = (data) => {
  return axios.post(API_URL + "api/officer/fcm-token", data);
};

const getOfficerPhotos = (userId) => {
  return axios.get(API_URL + "api/officer/photos/" + userId);
};

const createWorkOrderV2 = (data) =>
  axios.post(API_URL + "api/admin/workorder-content", data);

const getWorkOrdersV2ByOrgId = (orgId) =>
  axios.get(API_URL + "api/admin/workorder-content/" + orgId);

const updateWorkOrderV2 = (orgId, data) =>
  axios.put(API_URL + "api/admin/workorder-content/" + orgId, data);

const addDisciplinaryAction = (data) =>
  axios.post(API_URL + "api/disciplinary-action/create", data);

const getDisciplinaryActions = (paramsOrPage = 1, limit = 10) => {
  let url = `${API_URL}api/disciplinary-action/getAll`;
  const queryParams = new URLSearchParams();

  if (typeof paramsOrPage === "object" && paramsOrPage !== null) {
    const {
      page = 1,
      limit = 10,
      search,
      officerName,
      reportStatus,
      status,
      isActive,
      activeStatus,
      isPermanent,
      employmentType,
      siteId,
      officerId,
      userId,
    } = paramsOrPage;

    if (page !== undefined && page !== null) queryParams.append("page", page);
    if (limit !== undefined && limit !== null) queryParams.append("limit", limit);
    if (search !== undefined && search !== "") queryParams.append("search", search);
    if (officerName !== undefined && officerName !== "") queryParams.append("officerName", officerName);
    if (reportStatus !== undefined && reportStatus !== "" && reportStatus !== "All")
      queryParams.append("reportStatus", reportStatus);
    if (status !== undefined && status !== "" && status !== "All")
      queryParams.append("status", status);
    if (isActive !== undefined && isActive !== "" && isActive !== "All")
      queryParams.append("isActive", isActive);
    if (activeStatus !== undefined && activeStatus !== "" && activeStatus !== "All")
      queryParams.append("activeStatus", activeStatus);
    if (isPermanent !== undefined && isPermanent !== "" && isPermanent !== "All")
      queryParams.append("isPermanent", isPermanent);
    if (employmentType !== undefined && employmentType !== "" && employmentType !== "All")
      queryParams.append("employmentType", employmentType);
    if (siteId) queryParams.append("siteId", siteId);
    if (officerId) queryParams.append("officerId", officerId);
    if (userId) queryParams.append("userId", userId);
  } else {
    if (paramsOrPage !== undefined && paramsOrPage !== null)
      queryParams.append("page", paramsOrPage);
    if (limit !== undefined && limit !== null)
      queryParams.append("limit", limit);
  }

  const queryString = queryParams.toString();
  if (queryString) {
    url += `?${queryString}`;
  }
  return axios.get(url);
};

const getDisciplinaryActionById = (id) =>
  axios.get(API_URL + "api/disciplinary-action/get/" + id);

const deleteDisciplinaryAction = (id) =>
  axios.delete(API_URL + "api/disciplinary-action/delete/" + id);

const updateDisciplinaryAction = (id, data) =>
  axios.put(API_URL + "api/disciplinary-action/update/" + id, data);

const getDisciplinaryActionsByOfficerId = (officerId) =>
  axios.get(API_URL + "api/disciplinary-action/getByOfficer/" + officerId);

const addAvailabilitySchedule = (data) =>
  axios.post(API_URL + "api/availability-schedule/add", data);

const getAvailabilitySchedules = (params = {}) =>
  axios.get(API_URL + "api/availability-schedule/getAll", { params });

const getAvailabilityScheduleById = (id) =>
  axios.get(API_URL + "api/availability-schedule/get/" + id);

const getAvailabilityScheduleByOfficerId = (officerId) =>
  axios.get(API_URL + "api/availability-schedule/getByOfficeId/" + officerId);

const getOfficerCurrentWeekAvailability = (officerId, params = {}) =>
  axios.get(API_URL + "api/availability-schedule/current-week", {
    params: { officerId, ...params },
  });

const updateAvailabilitySchedule = (id, data) =>
  axios.put(API_URL + "api/availability-schedule/update/" + id, data);

const deleteAvailabilitySchedule = (id) =>
  axios.delete(API_URL + "api/availability-schedule/delete/" + id);

const addSeparationReport = (data) =>
  axios.post(API_URL + "api/employee-separation/create", data);

const getSeparationReports = (paramsOrPage, limit) => {
  let url = `${API_URL}api/employee-separation/get-all`;
  const queryParams = new URLSearchParams();

  if (typeof paramsOrPage === "object" && paramsOrPage !== null) {
    const {
      page = 1,
      limit = 10,
      search,
      status,
      employeeSignature,
      siteId,
      userId,
      officerId,
    } = paramsOrPage;

    if (page !== undefined && page !== null) queryParams.append("page", page);
    if (limit !== undefined && limit !== null) queryParams.append("limit", limit);
    if (search !== undefined && search !== "") queryParams.append("search", search);
    if (status !== undefined && status !== "" && status !== "All")
      queryParams.append("status", status);
    if (employeeSignature !== undefined && employeeSignature !== "")
      queryParams.append("employeeSignature", employeeSignature);
    if (siteId) queryParams.append("siteId", siteId);
    if (userId) queryParams.append("userId", userId);
    if (officerId) queryParams.append("officerId", officerId);
  } else if (paramsOrPage !== undefined && paramsOrPage !== null) {
    queryParams.append("page", paramsOrPage);
    if (limit !== undefined && limit !== null) {
      queryParams.append("limit", limit);
    }
  }

  const queryString = queryParams.toString();
  if (queryString) {
    url += `?${queryString}`;
  }
  return axios.get(url);
};

const getSeparationReportById = (id) =>
  axios.get(API_URL + "api/employee-separation/get/" + id);

const getSeparationReportsByOfficerId = (userId) =>
  axios.get(API_URL + "api/employee-separation/get-by-user/" + userId);

const updateSeparationReport = (id, data) =>
  axios.put(API_URL + "api/employee-separation/update/" + id, data);

const deleteSeparationReport = (id) =>
  axios.delete(API_URL + "api/employee-separation/delete/" + id);

const getAllMemos = () => axios.get(API_URL + "api/site-memo/getAll");

const getAllMemosWithStatus = (isSignedOrParamsObj, officerId) => {
  let url = `${API_URL}api/site-memo/getAllWithStatus`;
  const queryParams = new URLSearchParams();

  if (typeof isSignedOrParamsObj === "object" && isSignedOrParamsObj !== null) {
    const { isSigned, siteId, officerName, page, limit, officerId: offId } = isSignedOrParamsObj;
    if (isSigned !== undefined && isSigned !== "") queryParams.append("isSigned", isSigned);
    if (siteId) queryParams.append("siteId", siteId);
    if (officerName) queryParams.append("officerName", officerName);
    if (page) queryParams.append("page", page);
    if (limit) queryParams.append("limit", limit);
    if (offId) queryParams.append("officerId", offId);
  } else {
    const isSigned = isSignedOrParamsObj;
    if (isSigned !== undefined && isSigned !== "") queryParams.append("isSigned", isSigned);
    if (officerId) queryParams.append("officerId", officerId);
  }

  const queryString = queryParams.toString();
  if (queryString) {
    url += `?${queryString}`;
  }
  return axios.get(url);
};

const getMemoBySiteId = (siteId, isSigned) => {
  let url = `${API_URL}api/site-memo/getBySiteId/${siteId}`;
  if (isSigned !== undefined && isSigned !== "") {
    url += `?isSigned=${isSigned}`;
  }
  return axios.get(url);
};

/* ── Site Memo Content (Multiple Memos per Site) ── */
const createSiteMemoContent = (data) =>
  axios.post(API_URL + "api/site-memo-content/create", data);

const getSiteMemoContentBySite = (siteId) =>
  axios.get(API_URL + `api/site-memo-content/get/${siteId}`);

const getAllSiteMemoContent = () =>
  axios.get(API_URL + "api/site-memo-content/getAll");

const updateSiteMemoContent = (memoId, data) =>
  axios.put(API_URL + `api/site-memo-content/update/${memoId}`, data);

const deleteSiteMemoContent = (memoId) =>
  axios.delete(API_URL + `api/site-memo-content/delete/${memoId}`);

const getOfficersWithMemoContent = (paramsObj) =>
  axios.get(API_URL + "api/site-memo-content/getAllWithStatus", {
    params: paramsObj,
  });

const sendOfficerEmail = (formData) => {
  return axios.post(API_URL + "api/email/send", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

const getOfficerEmailsByContextId = (contextId) => {
  return axios.get(API_URL + `api/email/get/${contextId}`);
};

const getEmailsByThreadId = (threadId) => {
  return axios.get(API_URL + `api/email/getByThreadId/${threadId}`);
};

const getEmailThreads = (page = 1, limit = 15, search = "") => {
  let url = `${API_URL}api/email/getAllIndividualThreads?page=${page}&limit=${limit}`;
  if (search) {
    url += `&search=${encodeURIComponent(search)}`;
  }
  return axios.get(url);
};

const deleteEmailThread = (id) => {
  return axios.delete(API_URL + `api/email/delete/${id}`);
};

// ─── Automated Emails ─────────────────────────────────────────────────────────
const getAutomatedEmails = (type) => {
  return axios.get(API_URL + `api/automation-email/get?type=${type}`);
};

const addAutomatedEmail = (data) => {
  return axios.post(API_URL + "api/automation-email/create", data);
};

const updateAutomatedEmail = (id, data) => {
  return axios.post(API_URL + "api/automation-email/create", data);
};

// ─── Automation Email Logs ──────────────────────────────────────────────────
const getAutomationEmailLogs = (params = {}) => {
  return axios.get(API_URL + "api/automation-email-logs/get", { params });
};

const getAutomationEmailLogById = (id) => {
  return axios.get(API_URL + `api/automation-email-logs/get/${id}`);
};

// ─── Photostamps ─────────────────────────────────────────────────────────────
const addPhotostamp = (data) => {
  return axios.post(API_URL + "api/photostamps/add", data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

const getPhotostamps = (siteId, date) => {
  return axios.get(API_URL + `api/photostamps/get?siteId=${siteId}&date=${date}`);
};

const getPhotostampById = (id) => {
  return axios.get(API_URL + `api/photostamps/get/${id}`);
};

const deletePhotostamp = (id) => {
  return axios.delete(API_URL + `api/photostamps/delete/${id}`);
};

/* ══════════════════════════════════════════════════════════════
   Admin Notes
══════════════════════════════════════════════════════════════ */

// GET /api/admin/get-admins  →  all admins except self (role: admin | leadAdmin)
const getAdminsList = () => {
  return axios.get(API_URL + "api/admin/get-admins");
};

// GET /api/admin-note/get  →  all notes for current admin (sent + received)
// Each note has noteType: "sent" | "received"
const getAdminNotes = () => {
  return axios.get(API_URL + "api/admin-note/get");
};

// POST /api/admin-note/send  →  body: { adminId, content }
const addAdminNote = (data) => {
  return axios.post(API_URL + "api/admin-note/send", data);
};

const DataService = {
  createWorkOrderV2,
  getWorkOrdersV2ByOrgId,
  updateWorkOrderV2,
  getOfficerWithSchedules,
  getHourlyReportsBySiteId,
  getProfileById,
  forgetUserName,
  forgetUserPassword,
  addNewPassword,
  addClient,
  getClients,
  getSingleClient,
  updateClient,
  deleteClient,
  addClientUser,
  // getClientsUsers,
  getClientsUsersById,
  getClientsUserSingle,
  updateClientUser,
  updateClientUserPassword,
  deleteClientUser,
  addSiteUser,
  getSitesUsersById,
  getSiteUserSingle,
  updateSiteUser,
  updateSiteUserPassword,
  deleteSiteUser,
  addSites,
  getSites,
  getSitesById,
  updateSitesById,
  deleteSites,
  addIncidentCheck,
  getIncidentCheckList,
  getIncidentCheckListBySiteId,
  getIncidentCheckListById,
  updateIncidentCheckList,
  deleteIncidentCheckList,
  addcheckInOutCode,
  getcheckInOutCode,
  getcheckInOutCodeById,
  updatecheckInOutCode,
  deleteCheckInOutCode,
  downloadPdfCheckIn,
  downloadPdfTourStop,
  getLoaction,
  getOfficers,
  getCcrs,
  getOfficersById,
  Createschedule,
  Getschedule,
  CreateOfficer,
  officerFilter,
  getTimeSheetFiles,
  incidentFilter,
  maintenanceFilter,
  parkingFilter,
  passOnFilter,
  truckFilter,
  visitorFilter,
  tempFilter,
  updateOfficerById,
  ChangeOfficerPass,
  officerForgotPassword,
  officerVerifyOtp,
  addEquipmentType,
  getEquipmentType,
  getEquipmentTypeById,
  updateEquipmentType,
  deleteEquipmentType,
  handleAddEquipmentLists,
  getEquipmentLists,
  getEquipmentListById,
  updateEquipmentList,
  deleteEquipmentList,
  addTypeAssignment,
  getTypeAssignmentById,
  handleAddAssignSites,
  getEquipmentAssignSitesById,
  getIncidentType,
  getIncidentLists,
  getMaintenanceType,
  getMaintenanceLists,
  getObservationType,
  getObservationLists,
  getParkingViolationType,
  getParkingViolationLists,
  getVisitorIdTypeType,
  getVisitorIdTypeLists,
  getfieldInspection,
  fieldInspectionFilter,
  // getfieldInspectionById,
  getDailyActivityReport,
  getDailyActivityReportById,
  updateDailyActivityReport,
  deleteDailyActivity,
  deletedailyActivityImage,
  getSupervisorOfficer,
  addTourStops,
  getTourStops,
  getTourStopsById,
  updateTourStops,
  deleteTourStop,
  addPolicyManualList,
  getPolicyManual,
  getPolicyManualById,
  updatePolicyManual,
  deletePolicyManual,
  addCategory,
  getCategory,
  getCategoryById,
  updateCategory,
  deleteCategory,
  getSubCategory,
  updatePostOrder,
  addComment,
  sendEmail,
  getAllComment,
  getAllCommentById,
  getFieldInspection,
  getFieldInspectionById,
  updateFieldInspection,
  deleteFieldInspection,
  getIncedentReport,
  getIncedentReportById,
  getAllCommentIncident,
  updateIncedenReportr,
  deleteIncedentReport,
  deleteIncedentReportImage,
  getMaintenancetReport,
  getMaintenancetReportById,
  deletetMaintenancetReport,
  updateMaintenanceReport,
  deleteMaintenanceReportImage,
  getAllCommentMaintenance,
  getParkingtReport,
  getParkingtReportById,
  getAllCommentParkingViolation,
  updatParkingViolation,
  deletParkingReportImage,
  deletParkingReport,
  getPassOnLog,
  getPassOnLogById,
  updatPassOnLog,
  deletPassOnLogImage,
  deletPassOnLog,
  getTruckCheckIn,
  getTruckCheckInById,
  getAllCommentTruckLog,
  deleteTruckCheckIn,
  updateTruckCheckIn,
  deleteTruckCheckInImage,
  getVisitorLog,
  getVisitorLogById,
  updateVisitorUpdate,
  deleteVisitorReport,
  deleteVisitorReportImage,
  getAllCommentVisitor,
  getTemperatureLog,
  getSosLog,
  getTemperatureLogById,
  deleteTemperatureLog,
  updateTemperatureLog,
  deleteTemperatureLogImage,
  getAllCommentTemperatureLog,
  downloadFieldReports,
  addIncidentReport,
  getSitesByClientId,
  getSosById,
  updateSosLog,
  sosFilter,
  getVacationsList,
  getVacationRequestById,
  updateVacation,
  deleteVacation,
  addVacation,
  downloadVacationFile,
  getSchedulesByVacationId,
  trainingSubmit,
  filterIncident,
  getCheckInOutLog,
  checkInOutFilter,
  updateAdmin,
  getAdminData,
  timeClockSummary,
  trackFilter,
  deleteClockSummary,
  addClockSummary,
  updateClockSummary,
  payrollFilter,
  uploadChatFile,
  singlePayroll,
  siteActivityFilter,
  getCountries,
  getTourStopScans,
  getToolDetails,
  addNewTool,
  deleteTool,
  updateTool,
  Getfilterschedule,
  getAllTimeSheets,
  deletSheetById,
  updateSheetById,
  getScheduleByUserId,
  getChekoutAlerts,
  getSiteVisitsFeedback,
  createSiteVisitFeedback,
  getTimeSheet,
  updateSchedule,
  editSchedule,
  updateScheduleSlots,
  deleteSchedule,
  getScheduleById,
  getStatistics,
  fireOfficer,
  deleteOfficer,
  filterDates,
  getNotifications,
  updateNotification,
  getCallOffSchedules,
  getChatHistory,
  createWorkOrder,
  getAllWorkOrders,
  getWorkOrderBySerial,
  getWorkOrderById,
  updateWorkOrder,
  deleteWorkOrder,
  getWorkOrderByOrganizationId,
  getAllWorkOrderStatuses,
  getFiredOfficers,
  getFiredHistory,
  rehireOfficer,
  updateFCMToken,
  getOfficerPhotos,
  addDisciplinaryAction,
  getDisciplinaryActions,
  getDisciplinaryActionById,
  deleteDisciplinaryAction,
  updateDisciplinaryAction,
  // signDisciplinaryAction,
  getDisciplinaryActionsByOfficerId,
  addAvailabilitySchedule,
  getAvailabilitySchedules,
  getAvailabilityScheduleById,
  getAvailabilityScheduleByOfficerId,
  getOfficerCurrentWeekAvailability,
  updateAvailabilitySchedule,
  deleteAvailabilitySchedule,
  addSeparationReport,
  getSeparationReports,
  getSeparationReportById,
  getSeparationReportsByOfficerId,
  updateSeparationReport,
  deleteSeparationReport,
  getAllMemos,
  getAllMemosWithStatus,
  getMemoBySiteId,
  sendOfficerEmail,
  getOfficerEmailsByContextId,
  getEmailsByThreadId,
  getEmailThreads,
  deleteEmailThread,
  getAutomatedEmails,
  addAutomatedEmail,
  updateAutomatedEmail,
  getAutomationEmailLogs,
  getAutomationEmailLogById,
  addPhotostamp,
  getPhotostamps,
  getPhotostampById,
  deletePhotostamp,
  getSiteByOfficerId,
  /* ── Admin Notes ── */
  getAdminsList,
  getAdminNotes,
  addAdminNote,
  /* ── Site Memo Content (Multiple Memos) ── */
  createSiteMemoContent,
  getSiteMemoContentBySite,
  getAllSiteMemoContent,
  updateSiteMemoContent,
  deleteSiteMemoContent,
  getOfficersWithMemoContent,
  getAvailableSitePosts,
  getSiteScheduleCoverage,
};

export default DataService;
