import axios from 'axios';

const defaultApiUrl =
  typeof window === 'undefined'
    ? 'http://localhost:4000'
    : window.location.protocol === 'https:'
      ? '/api'
      : `${window.location.protocol}//${window.location.hostname}:4000`;

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || defaultApiUrl;

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

export function buildSearchParams(params = {}) {
  return Object.entries(params).reduce((query, [key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query[key] = value;
    }
    return query;
  }, {});
}
