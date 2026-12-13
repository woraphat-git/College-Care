import axios from "axios";

const APP_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export interface RegisterInput {
    firstname:string;
    lastname:string;
    email:string;
    password:string;

}

export const registerUser = (input: RegisterInput) =>
    axios.post(`${APP_URL}/auth/register`,input);