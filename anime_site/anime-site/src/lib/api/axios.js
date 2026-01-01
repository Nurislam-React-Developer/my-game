import axios from "axios";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey =
  typeof window === "undefined"
    ? process.env.SUPABASE_SERVICE_KEY
    : process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

console.log("🔑 Environment check:");
console.log("URL:", supabaseUrl);
console.log("Key first 20 chars:", supabaseKey?.substring(0, 20));

if (!supabaseUrl) {
  throw new Error(
    "Supabase URL is not defined. Please set NEXT_PUBLIC_SUPABASE_URL."
  );
}
if (!supabaseKey) {
  throw new Error(
    "Supabase API key is not defined. Please set NEXT_PUBLIC_SUPABASE_ANON_KEY for client and SUPABASE_SERVICE_KEY for server."
  );
}

// Создаем инстанс axios для Supabase
export const supabaseApi = axios.create({
  baseURL: `${supabaseUrl}/rest/v1`,
  headers: {
    apikey: supabaseKey,
    Authorization: `Bearer ${supabaseKey}`,
    "Content-Type": "application/json",
    Prefer: "return=representation",
  },
});

// Перехватчики
supabaseApi.interceptors.request.use(
  (config) => {
    console.log("🚀 API Request:", config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error("❌ Request Error:", error);
    return Promise.reject(error);
  }
);

supabaseApi.interceptors.response.use(
  (response) => {
    console.log(
      "✅ API Response:",
      response.status,
      response.data?.length || 0,
      "items"
    );
    return response;
  },
  (error) => {
    console.error("❌ Response Error:", {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    });
    return Promise.reject(error);
  }
);
