import axios from "axios";

const API = axios.create({
  baseURL: "https://transitads.onrender.com",
  withCredentials: true // cookies ke liye
});

export default API;
