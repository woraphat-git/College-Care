import axios from "axios";

const APP_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export interface RegisterInput {
    firstname:string;
    lastname:string;
    email:string;
    password:string;

}

export interface loginInput {
    email:string;
    password:string;
}

export interface loginResponse {
    message:string;
    token:string;
    role: "admin" | "tech" | "user";
    user:{
        id:number;
        firstname:string;
        lastname:string;
        email:string;
        
    };
}

export const registerUser = (input: RegisterInput) =>
    axios.post(`${APP_URL}/auth/register`,input);

export const loginUser = (input: loginInput) =>
    axios.post(`${APP_URL}/auth/login`,input);
