import axios from 'axios';

const api = axios.create({
  baseURL: '/api', // We can use env vars later
  headers: {
    'Content-Type': 'application/json'
  }
});

export default api;
