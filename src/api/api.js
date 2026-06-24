import axios from "axios";
import TokenService from "../services/token.service";

const instance = axios.create({
    baseURL: process.env.VUE_APP_API_URL + '/api', // Use ngrok URL directly
    headers: {
        Accept: 'application/json'
    }
});

// Interceptor pour ajouter automatiquement le token JWT
instance.interceptors.request.use(
    (config) => {
        const token = TokenService.getLocalAccessToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Interceptor pour gérer les erreurs de réponse (401, etc.)
instance.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response && error.response.status === 401) {
            // Token expiré ou invalide - rediriger vers login
            TokenService.removeUser();
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default instance;