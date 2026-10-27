import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import DataService from "../services/data.service";
import { useAuth } from "../authPages/AuthContext";

const OfficerContext = createContext(null);

export const OfficerProvider = ({ children }) => {
  const { token } = useAuth() || {};
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetched, setFetched] = useState(false);

  const fetchOfficers = useCallback((forceRefresh = false) => {
    const hasToken = token || localStorage.getItem("token");
    if (!hasToken) {
      return Promise.resolve([]);
    }

    // Return cached resp immediately if already fetched and no force refresh requested
    if (fetched && !forceRefresh && officers.length > 0) {
      return Promise.resolve(officers);
    }

    setLoading(true);
    return DataService.getOfficers({ dropdown: true })
      .then((res) => {
        const data = res?.data?.data || [];
        setOfficers(data);
        setFetched(true);
        return data;
      })
      .catch((err) => {
        console.error("Failed to fetch officers for context", err);
        return [];
      })
      .finally(() => {
        setLoading(false);
      });
  }, [fetched, officers, token]);

  useEffect(() => {
    const hasToken = token || localStorage.getItem("token");
    if (hasToken) {
      fetchOfficers();
    } else {
      setOfficers([]);
      setFetched(false);
    }
  }, [token, fetchOfficers]);

  return (
    <OfficerContext.Provider
      value={{
        officers,
        loading,
        fetched,
        fetchOfficers,
        refreshOfficers: () => fetchOfficers(true),
      }}
    >
      {children}
    </OfficerContext.Provider>
  );
};

export const useOfficerContext = () => {
  const context = useContext(OfficerContext);
  if (!context) {
    throw new Error("useOfficerContext must be used within an OfficerProvider");
  }
  return context;
};
