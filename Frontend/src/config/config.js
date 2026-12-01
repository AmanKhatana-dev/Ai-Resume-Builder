const AUTH_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const API_KEY = import.meta.env.VITE_STRAPI_API_KEY;
const GEMENI_API_KEY = import.meta.env.VITE_GEMENI_API_KEY;
const VITE_APP_URL = import.meta.env.VITE_APP_URL?.trim() ? import.meta.env.VITE_APP_URL.trim() : "/";
// VITE_APP_URL = import.meta.env.VITE_APP_URL?.trim() || "/"; shorter version of above line but i am not sure of using it
let API_BASE_URL;

if(VITE_APP_URL.endsWith("/")){
  API_BASE_URL = VITE_APP_URL + "api/";
}else{
  API_BASE_URL = VITE_APP_URL + "/api/";
}

export { AUTH_KEY, API_KEY, GEMENI_API_KEY,VITE_APP_URL,API_BASE_URL };
