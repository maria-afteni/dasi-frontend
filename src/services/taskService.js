const API_URL = process.env.REACT_APP_API_URL;

export const taskService = {
  async loadTasks(token, page = 1, per_page = 20) {
    try {
      console.log("[Tasks] Loading tasks:", {
        page,
        per_page,
        apiUrl: API_URL,
      });
      const params = new URLSearchParams({
        page,
        per_page,
      });

      const res = await fetch(`${API_URL}/list-tasks?${params}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log(`[Tasks] Response status: ${res.status}`);

      if (!res.ok) {
        const errorText = await res.text();
        console.error(`[Tasks] API Error (${res.status}):`, errorText);

        if (res.status === 500) {
          throw new Error(
            "Backend server error (500). The list-tasks endpoint is experiencing issues. Contact the backend team.",
          );
        }
        if (res.status === 401) {
          throw new Error(
            "Unauthorized. Your session may have expired. Please login again.",
          );
        }
        throw new Error(
          `API Error: ${res.status} - ${errorText.substring(0, 100)}`,
        );
      }

      const data = await res.json();
      console.log("[Tasks] Tasks loaded:", data);
      return data;
    } catch (err) {
      console.error("[Tasks] Load error:", err.message);
      throw err;
    }
  },

  async getPersonalAnalytics(token, fields = [], aggs = []) {
    try {
      const params = new URLSearchParams();

      const finalFields = fields.length
        ? fields
        : ["status", "processing_time_s", "target_face_ratio"];
      const finalAggs = aggs.length ? aggs : ["cnt", "avg", "avg"];

      finalFields.forEach((f) => params.append("fields", f));
      finalAggs.forEach((a) => params.append("aggs", a));

      const res = await fetch(
        `${API_URL}/test-personal-analytics?${params.toString()}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.ok) throw new Error("Failed to fetch analytics");
      return await res.json();
    } catch (err) {
      console.error("[Analytics] Error:", err);
      throw err;
    }
  },

  async getBatchAnalytics(token, userIds, fields = [], aggs = []) {
    try {
      const params = new URLSearchParams();

      userIds.forEach((id) => params.append("user_id", id));

      fields.forEach((f) => params.append("fields", f));
      aggs.forEach((a) => params.append("aggs", a));

      const res = await fetch(
        `${API_URL}/test-batch-analytics?${params.toString()}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (res.status === 403)
        throw new Error("Forbidden: Admin access required");
      if (!res.ok) throw new Error("Failed to fetch batch analytics");

      return await res.json(); 
    } catch (err) {
      console.error("[Admin Analytics] Error:", err);
      throw err;
    }
  },
};
