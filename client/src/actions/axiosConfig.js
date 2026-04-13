import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_APP_API_URL || '',
});

console.log("api:", api.defaults.baseURL)

export default api;