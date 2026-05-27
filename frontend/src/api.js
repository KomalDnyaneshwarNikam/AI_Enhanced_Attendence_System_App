/*import axios from "axios";

export const api = axios.create({
    baseURL: "http://localhost:5000"   // backend port
});*/

import axios from "axios";

const BASE_URL = `http://${window.location.hostname}:5000`;

export const api = axios.create({
  baseURL: BASE_URL
});

