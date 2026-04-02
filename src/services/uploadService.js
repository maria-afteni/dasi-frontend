const API_URL = process.env.REACT_APP_API_URL;

export const uploadService = {
  async submitTask(taskData, token) {
    try {
      const res = await fetch(`${API_URL}/submit-task`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(taskData),
      });

      const data = await res.json();
      if (!res.ok) return { error: data.message || `Error ${res.status}` };
      return { data, error: null };
    } catch (err) {
      return { error: "Failed to submit task to server." };
    }
  },

  async uploadTempFile(uuid, file, token) {
    try {
      const formData = new FormData();
      formData.append("uuid", uuid);
      formData.append("storage_type", "raw");
      formData.append("file", file);

      const res = await fetch(`${API_URL}/temp-upload-file`, {
        method: "POST",
        headers: {
          Authorization: "Basic c2VydmljZUBleGFtcGxlLmNvbTpQYXNzd29yZDEyMw==",
        },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) return { error: data.message || "File upload failed" };
      return { data, error: null };
    } catch (err) {
      console.error("[Service] Upload error:", err);
      return { error: "Network error during file upload." };
    }
  },

  async updateTaskStatus(uuid, status, token) {
    try {
      const res = await fetch(`${API_URL}/update-status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ uuid, status }),
      });
      const data = await res.json();
      return res.ok ? { data, error: null } : { error: data.message };
    } catch (err) {
      return { error: "Failed to update task status." };
    }
  },

  async getTaskStatus(uuid, token) {
    try {
      const res = await fetch(`${API_URL}/list-tasks?page=1&per_page=50`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (!res.ok) return { error: "Failed to fetch status" };

      const tasks = data.tasks || data;
      const task = tasks.find((t) => t.uuid === uuid || t.task_uuid === uuid);

      return { data: task, error: null };
    } catch (err) {
      return { error: "Polling error" };
    }
  },

  async downloadTempFile(uuid, storageType) {
    try {
      // Documentation shows parameters are passed via query string
      const queryParams = new URLSearchParams({
        uuid: uuid,
        storage_type: storageType,
      }).toString();

      const res = await fetch(`${API_URL}/temp-download-file?${queryParams}`, {
        method: "GET",
        headers: {
          // Note: Documentation specifies Basic Auth for this endpoint
          Authorization: "Basic c2VydmljZUBleGFtcGxlLmNvbTpQYXNzd29yZDEyMw==",
        },
      });

      if (!res.ok) {
        // Handle JSON error response if the file isn't found or auth fails
        const errorData = await res.json().catch(() => ({}));
        return {
          error:
            errorData.message ||
            `Error ${res.status}: Failed to retrieve file.`,
        };
      }

      // Convert the binary stream response into a Blob
      const blob = await res.blob();

      // Create a local URL that can be used by OBJLoader or <a> tags
      const fileUrl = URL.createObjectURL(blob);

      return { data: fileUrl, error: null };
    } catch (err) {
      console.error("[Service] Download error:", err);
      return { error: "Network error during file download." };
    }
  },
  revokeFileUrl(url) {
    if (url && url.startsWith("blob:")) {
      URL.revokeObjectURL(url);
    }
  },
};
