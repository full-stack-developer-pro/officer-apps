import React from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { RestrictedAccess } from "./PrivateComponent/RestrictedAccess";
import Login from "./authPages/Login";
import Dashobard from "./pages/Dashboard";
import CompanyInfo from "./pages/setup/account/CompanyInfo";
import ClientSite from "./pages/ClientSite";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route exact path="/" element={<Login />} />
        <Route element={<RestrictedAccess />}>
          <Route exact path="/dashboard" element={<Dashobard />} />
          <Route exact path="/setup/account/company-info" element={<CompanyInfo />} />
          <Route exact path="/clients-site" element={<ClientSite />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
