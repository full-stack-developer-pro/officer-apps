import axios from "axios";
// const API_URL = "http://localhost:8000/";

const API_URL =
  process.env.NODE_ENV != "production"
    ? "https://sbgbackend.ingenioushitech.site/"
    : "https://sbgbackend.ingenioushitech.site/";

// const register = (username, email, password) => {
//   return axios.post(API_URL + "api/users/register", {
//     username,
//     email,
//     password,
//   });
// };

const login = (username, password) => {
  return axios.post(API_URL + "api/admin/login", {
    userName: username,
    password,
  });
};

const logout = () => {
  localStorage.removeItem("user");
  return axios.post(API_URL + "signout").then((response) => {
    return response?.data;
  });
};

const getCurrentUser = () => {
  return JSON.parse(localStorage.getItem("user"));
};
const getCurrentUserTokken = () => {
  return JSON.parse(localStorage.getItem("token"));
};

const AuthService = {
  // register,
  login,
  logout,
  getCurrentUser,
  getCurrentUserTokken,
};

export default AuthService;
