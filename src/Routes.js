import React from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { RestrictedAccess } from "./PrivateComponent/RestrictedAccess";
import Login from "./authPages/Login";
import Dashobard from "./pages/Dashboard";
import CompanyInfo from "./pages/setup/account/CompanyInfo";
import ClientSite from "./pages/ClientSite";
import ManageOfficers from "./pages/officers/ManageOfficers";
import AddOfficer from "./pages/officers/AddOfficer";
import EditOfficer from "./pages/officers/EditOfficer";
import MemoReport from "./pages/officers/MemoReport";
import SiteMemosReport from "./pages/officers/SiteMemosReport";
import VacationRequestsList from "./pages/officers/VacationRequestsList";
import ManageEmailThreads from "./pages/officers/ManageEmailThreads";
import EquipmentTypes from "./pages/setup/listTypes/EquipmentTypes";
import IncidentTypeList from "./pages/setup/listTypes/IncidentTypeList";
import MaintenanceTypeList from "./pages/setup/listTypes/MaintenanceTypeList";
import ObservationTypeList from "./pages/setup/listTypes/ObservationTypeList";
import ParkingViolationTypeList from "./pages/setup/listTypes/ParkingViolationTypeList";
import VisitorIdTypeList from "./pages/setup/listTypes/VisitorIdTypeList";
import PolicyManualList from "./pages/setup/PolicyManualList";
import SiteActivityList from "./pages/reports/SiteActivityList";
import DailyActivityReportsList from "./pages/reports/DailyActivityReportsList";
import FieldInspectionsReportList from "./pages/reports/FieldInspectionsReportList";
import IncidentReportsList from "./pages/reports/IncidentReportsList";
import MaintenanceRequestList from "./pages/reports/MaintenanceRequest/MaintenanceRequestList";
import ParkingViolationsList from "./pages/reports/ParkingViolations/ParkingViolationsList";
import PassOnLogList from "./pages/reports/PassOnLogList/PassOnLogList";
import Sites from "./pages/setup/SitesList/SitesList";
import CheckinoutCodesList from "./pages/setup/SitesList/CheckinoutCodesList";
import IncidentChecklistDetails from "./pages/setup/SitesList/IncidentChecklistDetails";
import PostOrderList from "./pages/setup/SitesList/PostOrderList";
import SiteTourStopsList from "./pages/setup/SitesList/SiteTourStopsList";
import SiteUserList from "./pages/setup/SitesList/SiteUserList";
import SignInLogList from "./pages/reports/SignInLogList/SignInLogList";
import SosLogList from "./pages/reports/SosLogsList/SosLogList";
import TemperatureLogList from "./pages/reports/TemperatureLogList/TemperatureLogList";
import TruckLogList from "./pages/reports/TruckLogList/TruckLogList";
import VisitorLogList from "./pages/reports/VisitorLogList/VisitorLogList";
import IncidentAnalysisList from "./pages/reports/IncidentAnalysisList/IncidentAnalysisList";
import ClockInOutTimesList from "./pages/timeAndAttendance/ClockInOutTimesList/ClockInOutTimesList";
import TimeClockSummaryReportsList from "./pages/timeAndAttendance/TimeClockSummaryReportsList/TimeClockSummaryReportsList";
import PayrollList from "./pages/timeAndAttendance/PayrollList/PayrollList";
import LiveFeed from "./pages/timeAndAttendance/LiveFeed";
import CheckInOutLogsList from "./pages/reports/CheckInLogs/CheckInOutLogsList";
import ScheduleList from "./pages/timeAndAttendance/ScheduleList/ScheduleList";
import CallCenterRepsList from "./pages/setup/CallCenterRepsList/CallCenterrepsList";
import TourStopsList from "./pages/tourTracking/TourStopsList";
import TimeSheets from "./pages/officers/TimeSheets";
import LocationAlerts from "./pages/checkoutAlerts/LocationAlerts";
import SiteVisitFeedbacksList from "./pages/siteVisitFeedbacks/SiteVisitFeedbacksList";
import CallOffDuties from "./pages/timeAndAttendance/CallOffDuties";
import TimeSheetsPdf from "./pages/officers/TimeSheetsPdf";
import OfficerTimeSheetFiles from "./pages/officers/OfficerTimeSheetFiles";
import NotificationDetails from "./pages/NotificationDetails";
import AdminChat from "./pages/chat/AdminChat";
import ManageOrganizations from "./pages/organizations/ManageOrganizations";
import AddOrganization from "./pages/organizations/AddOrganization";
import EditOrganization from "./pages/organizations/EditOrganization";
import WorkOrderForm from "./pages/WorkOrderForm";
import WorkOrderV2Form from "./pages/organizations/WorkOrderV2Form";
import OrganizationWorkOrders from "./pages/organizations/OrganizationWorkOrders";
import FiredOfficers from "./pages/officers/FiredOfficers";
import FireHistory from "./pages/officers/FireHistory";
import OfficerSchedules from "./pages/reports/OfficerSchedules";
import HourlyReportsList from "./pages/reports/HourlyReportsList";
import DisciplinaryActionList from "./pages/officers/DisciplinaryActionList";
import SeperationReportList from "./pages/officers/SeperationReportList";
import AvailabilitySchedules from "./pages/timeAndAttendance/AvailabilitySchedules/AvailabilitySchedules";
import Memo from "./pages/Memo";
import ManageAutomatedEmails from "./pages/officers/ManageAutomatedEmails";
import ManageAutomatedEmailLogs from "./pages/officers/ManageAutomatedEmailLogs";
import Photostamps from "./pages/setup/SitesList/Photostamps";
import AdminNotes from "./pages/adminNotes/AdminNotes";
import SiteMemosList from "./pages/setup/SitesList/SiteMemosList";
import SiteMemoEditor from "./pages/setup/SitesList/SiteMemoEditor";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route exact path="/" element={<Login />} />
        <Route element={<RestrictedAccess />}>
          <Route exact path="/dashboard" element={<Dashobard />} />
          <Route
            exact
            path="/setup/account/company-info"
            element={<CompanyInfo />}
          />
          <Route exact path="/clients-site" element={<ClientSite />} />
          <Route
            exact
            path="/organizations/manage-organizations"
            element={<ManageOrganizations />}
          />
          <Route
            exact
            path="/organizations/add-organization"
            element={<AddOrganization />}
          />
          <Route
            exact
            path="/organizations/edit-organization/:id"
            element={<EditOrganization />}
          />
          <Route
            exact
            path="/organizations/:id/work-orders"
            element={<OrganizationWorkOrders />}
          />
          <Route
            exact
            path="/officers/manage-officers"
            element={<ManageOfficers />}
          />
          <Route exact path="/location-alerts" element={<LocationAlerts />} />
          <Route exact path="/officers/time-sheets" element={<TimeSheets />} />
          <Route
            exact
            path="/officers/time-sheet-pdf"
            element={<TimeSheetsPdf />}
          />
          <Route
            exact
            path="/officer-timesheet-files/:officerId"
            element={<OfficerTimeSheetFiles />}
          />
          <Route
            exact
            path="/officers/manage-officers/add-officer"
            element={<AddOfficer />}
          />
          <Route
            exact
            path="/officers/manage-officers/update-officer/:id"
            element={<EditOfficer />}
          />
          <Route
            exact
            path="/officers/vacation-request"
            element={<VacationRequestsList />}
          />
          <Route
            exact
            path="/officers/email-threads"
            element={<ManageEmailThreads />}
          />
          <Route
            exact
            path="/officers/disciplinary-action"
            element={<DisciplinaryActionList />}
          />
          <Route
            exact
            path="/officers/seperation-reports"
            element={<SeperationReportList />}
          />
          <Route exact path="/officers/fired" element={<FiredOfficers />} />
          <Route
            exact
            path="/officers/fire-history/:id"
            element={<FireHistory />}
          />
          <Route exact path="/equipment-type" element={<EquipmentTypes />} />
          <Route exact path="/incident-type" element={<IncidentTypeList />} />
          <Route
            exact
            path="/maintenance-type"
            element={<MaintenanceTypeList />}
          />
          <Route
            exact
            path="/observation-type"
            element={<ObservationTypeList />}
          />
          <Route
            exact
            path="/parking-violation-type"
            element={<ParkingViolationTypeList />}
          />
          <Route exact path="/visitorid-type" element={<VisitorIdTypeList />} />
          <Route exact path="/policy-manual" element={<PolicyManualList />} />
          <Route exact path="/site-activity" element={<SiteActivityList />} />
          <Route
            exact
            path="/daily-activity-reports"
            element={<DailyActivityReportsList />}
          />
          <Route
            exact
            path="/field-inspections"
            element={<FieldInspectionsReportList />}
          />
          <Route
            exact
            path="/incident-reports"
            element={<IncidentReportsList />}
          />
          <Route
            exact
            path="/maintenance-requests"
            element={<MaintenanceRequestList />}
          />
          <Route
            exact
            path="/parking-violations"
            element={<ParkingViolationsList />}
          />
          <Route exact path="/pass-on-logs" element={<PassOnLogList />} />
          <Route exact path="/sign-in-log" element={<SignInLogList />} />
          <Route exact path="/sos-logs" element={<SosLogList />} />
          <Route
            exact
            path="/temperature-log"
            element={<TemperatureLogList />}
          />
          <Route exact path="/truck-logs" element={<TruckLogList />} />
          <Route exact path="/visitor-logs" element={<VisitorLogList />} />
          <Route
            exact
            path="/incident-analysis"
            element={<IncidentAnalysisList />}
          />
          <Route exact path="/sites" element={<Sites />} />
          <Route
            exact
            path="/site-visit-feedbacks"
            element={<SiteVisitFeedbacksList />}
          />
          <Route exact path="/site-users/:id" element={<SiteUserList />} />
          <Route exact path="/post-order/:id" element={<PostOrderList />} />
          <Route
            exact
            path="/incident-checklist/:id"
            element={<IncidentChecklistDetails />}
          />
          <Route
            exact
            path="/check-in-out-codes/:id"
            element={<CheckinoutCodesList />}
          />
          <Route
            exact
            path="/site-tour-stops/:id"
            element={<SiteTourStopsList />}
          />
          <Route
            exact
            path="/clock-in-out-records"
            element={<ClockInOutTimesList />}
          />
          <Route
            exact
            path="/officers/memo-reports"
            element={<MemoReport />}
          />
          <Route
            exact
            path="/officers/site-memo-reports"
            element={<SiteMemosReport />}
          />
          <Route
            exact
            path="/time-clock-summary-reports"
            element={<TimeClockSummaryReportsList />}
          />
          <Route exact path="/payroll" element={<PayrollList />} />
          <Route exact path="/live-feed" element={<LiveFeed />} />
          <Route
            exact
            path="/check-in-out-logs"
            element={<CheckInOutLogsList />}
          />
          <Route exact path="/schedule" element={<ScheduleList />} />
          <Route exact path="/call-off-schedules" element={<CallOffDuties />} />
          <Route
            exact
            path="/availability-schedules"
            element={<AvailabilitySchedules />}
          />
          <Route
            exact
            path="/call-center-reps"
            element={<CallCenterRepsList />}
          />
          <Route exact path="/tour-stop-scans" element={<TourStopsList />} />
          <Route
            exact
            path="/notification-details/:officerId/:siteId"
            element={<NotificationDetails />}
          />
          <Route exact path="/chat" element={<AdminChat />} />
          <Route
            exact
            path="/organizations/work-order-form"
            element={<WorkOrderForm />}
          />
          <Route
            exact
            path="/work-order-v2/create"
            element={<WorkOrderV2Form />}
          />
          <Route
            exact
            path="/work-order-v2/edit/:organizationId"
            element={<WorkOrderV2Form />}
          />
          <Route exact path="/hourly-reports" element={<OfficerSchedules />} />
          <Route
            exact
            path="/hourly-reports/:siteId/:officerId"
            element={<HourlyReportsList />}
          />
          <Route exact path="/sites/:siteId/memo" element={<Memo />} />
          <Route exact path="/sites/:siteId/memos" element={<SiteMemosList />} />
          <Route exact path="/sites/:siteId/memos/new" element={<SiteMemoEditor />} />
          <Route exact path="/sites/:siteId/memos/:memoId/edit" element={<SiteMemoEditor />} />
          <Route exact path="/sites/:siteId/photostamps" element={<Photostamps />} />
          <Route
            exact
            path="/officers/automated-emails"
            element={<ManageAutomatedEmails />}
          />
          <Route
            exact
            path="/officers/automated-email-logs"
            element={<ManageAutomatedEmailLogs />}
          />
          <Route
            exact
            path="/admin-notes"
            element={<AdminNotes />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
