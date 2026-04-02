import React, { useState} from "react";
import { Icon } from "../Icon/Icon";
import { useNavigate } from "react-router-dom";
import { uploadService } from "../../services/uploadService";

const isTokenExpired = (token) => {
  if (!token) return true;
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(window.atob(base64));
    
    return payload.exp * 1000 < Date.now();
  } catch (e) {
    return true; 
  }
};

export const UploadPage = ({ token, onLogout, onUploadSuccess }) => {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [algorithm, setAlgorithm] = useState("quadric_edge_collapse");
  const [targetRatio, setTargetRatio] = useState(0.75);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null); 
  

  const handleFileChange = (e) => {
    if (!token || isTokenExpired(token)) {
      alert("Your session has expired. Please log in again.");
      onLogout(); 
      return;
    }

    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (isTokenExpired(token)) {
      onLogout();
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const initialTaskData = {
        alg: algorithm,
        file_name: file.name,
        file_size_bytes: 25819,
        target_face_ratio: parseFloat(targetRatio),
      };

      const taskRes = await uploadService.submitTask(initialTaskData, token);

      if (taskRes.error) {
        setError(taskRes.error);
        
        return;
      }

      const uuid = taskRes.data?.task_uuid;
      if (!uuid) {
        setError("Server did not return a valid Task UUID.");
        
        return;
      }
      const uploadRes = await uploadService.uploadTempFile(uuid, file, token);

      if (uploadRes.error) {
        setError(uploadRes.error);
        return;
      }
      
      await uploadService.updateTaskStatus(uuid, "uploaded", token);

      setTimeout(() => {
        navigate("/dashboard");
      }, 2000);
      
      setFile(null);
      setAlgorithm("quadric_edge_collapse");
      setTargetRatio(0.75);
      alert("File uploaded and task created successfully!");
      onUploadSuccess();
      
      
    } catch (err) {
      console.error("[Upload] Critical Error:", err);
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="upload-card">
      <Icon type="upload" />
      <h2>Upload 3D Mesh (STL/OBJ)</h2>
  
      {error && (
        <div style={{ 
          backgroundColor: "#fee2e2", 
          color: "#b91c1c", 
          padding: "12px", 
          borderRadius: "8px", 
          marginBottom: "16px",
          border: "1px solid #fecaca",
          fontSize: "0.9rem"
        }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      <p style={{ color: "#64748b" }}>Upload and optimize your mesh</p>

      <div style={{ marginTop: "20px", textAlign: "left" }}>
        <label>
          <strong>File:</strong>
          <input
            type="file"
            accept=".obj,.stl"
            onChange={handleFileChange}
            style={{ marginTop: "8px", display: "block" }}
          />
          {file && (
            <p style={{ color: "#22c55e", marginTop: "4px" }}>✓ {file.name}</p>
          )}
        </label>

        <label style={{ marginTop: "16px", display: "block" }}>
          <strong>Algorithm:</strong>
          <select
            value={algorithm}
            onChange={(e) => setAlgorithm(e.target.value)}
            style={{ marginTop: "8px", width: "100%", padding: "8px" }}
          >
            <option value="quadric_edge_collapse">Quadric Edge Collapse</option>
            <option value="vertex_clustering">Vertex Clustering</option>
          </select>
        </label>

        <label style={{ marginTop: "16px", display: "block" }}>
          <strong>Target Face Ratio:</strong>
          <input
            type="number"
            min="0"
            max="1"
            step="0.05"
            value={targetRatio}
            onChange={(e) => setTargetRatio(e.target.value)}
            style={{ marginTop: "8px", width: "100%", padding: "8px" }}
          />
          <small style={{ color: "#64748b", marginTop: "4px", display: "block" }}>
            0 = maximum reduction, 1 = no reduction
          </small>
        </label>
      </div>

      <button
        className="btn-primary"
        onClick={handleUpload}
        disabled={loading || !file}
        style={{ marginTop: "20px" }}
      >
        {loading ? "Processing..." : "Upload & Process"}
      </button>
    </div>
  );
};