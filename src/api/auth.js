import axios from "axios";

const instance = axios.create({
    baseURL: process.env.VUE_APP_AUTH_URL || 'http://192.168.1.231:8080',
    headers: {
        Accept: 'application/json'
    }
});

export default instance;