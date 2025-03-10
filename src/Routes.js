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
import VacationRequests from "./pages/VacationRequests";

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
            path="/officers/manage-officers"
            element={<ManageOfficers />}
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
            element={<VacationRequests />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
