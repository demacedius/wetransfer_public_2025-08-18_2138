import axios from "axios";

const instance = axios.create({
    baseURL: process.env.VUE_APP_AUTH_URL, // Use ngrok URL directly
    headers: {
        Accept: 'application/json'
    }
});

export default instance;