const API_URL = process.env.REACT_APP_API_URL;

export const authService = {
  async login(email, password) {
    try {
      if (!API_URL) {
        throw new Error(
          "API URL is not configured. Set REACT_APP_API_URL environment variable.",
        );
      }

      const payload = { email, password };
      console.log(`[Auth] Attempting login to ${API_URL}/sign-in`);
      console.log(`[Auth] Request payload:`, payload);

      const res = await fetch(`${API_URL}/sign-in`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      console.log(`[Auth] Response status: ${res.status}`);
      console.log(`[Auth] Response headers:`, {
        contentType: res.headers.get("content-type"),
        corsHeader: res.headers.get("access-control-allow-origin"),
      });

      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await res.text();
        throw new Error(`Server error: ${text.substring(0, 150)}`);
      }

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Login failed");

      const token = data.access_token || data.token || data.accessToken;
      if (!token) throw new Error("No token in response");

      localStorage.setItem("token", token);
      console.log("[Auth] Login successful, token stored");
      return token;
    } catch (err) {
      const errorMsg = err.message || "Login failed";
      console.error(`[Auth] Login error: ${errorMsg}`);
      console.error(`[Auth] Full error:`, err);
      console.error(`[Auth] API endpoint: ${API_URL}/sign-in`);

      // Provide helpful hints for common errors
      if (errorMsg.includes("Failed to fetch")) {
        throw new Error(`Network error: Cannot reach API at ${API_URL}`);
      }
      if (errorMsg.includes("CORS")) {
        throw new Error(`CORS error`);
      }
      throw new Error(errorMsg);
    }
  },

  async register(email, password) {
    try {
      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      console.log(`[Auth] Attempting registration to ${API_URL}/sign-up`);

      const res = await fetch(`${API_URL}/sign-up`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      console.log(`[Auth] Response status: ${res.status}`);

      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await res.text();
        throw new Error(`Server error: ${text.substring(0, 150)}`);
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Registration failed");

      console.log("[Auth] Registration successful", data);
      return true;
    } catch (err) {
      const errorMsg = err.message || "Registration failed";
      console.error(`[Auth] Register error: ${errorMsg}`);

      if (errorMsg.includes("Failed to fetch")) {
        throw new Error(`Network error: Cannot reach API at ${API_URL}`);
      }
      if (errorMsg.includes("CORS")) {
        throw new Error(`CORS error`);
      }
      throw new Error(errorMsg);
    }
  },

  logout() {
    localStorage.removeItem("token");
  },

  getToken() {
    return localStorage.getItem("token");
  },
};
