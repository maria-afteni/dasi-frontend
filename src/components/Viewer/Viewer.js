import React, { Suspense, useLayoutEffect, useState, useEffect } from "react";
import { Canvas, useLoader } from "@react-three/fiber";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader"; 
import { OrbitControls, Stage, Center } from "@react-three/drei";
import { useParams, useNavigate } from "react-router-dom";
import { uploadService } from "../../services/uploadService"; // Import your service
import "./Viewer.css";

const MeshModel = ({ url, color }) => {
  const obj = useLoader(OBJLoader, url);
    
  useLayoutEffect(() => {
    if (obj) {
      obj.traverse((child) => {
        if (child.isMesh) {
          child.material.color.set(color);
          child.material.wireframe = true;
        }
      });
    }
  }, [obj, color]);

  return (
    <Center>
      <primitive object={obj} />
    </Center>
  );
};

export const Viewer = () => {
  const { taskUuid } = useParams();
  const navigate = useNavigate();

  const [urls, setUrls] = useState({ original: null, optimized: null });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchModels = async () => {
      setLoading(true);
      try {
        const [rawRes, procRes] = await Promise.all([
          uploadService.downloadTempFile(taskUuid, "raw"),
          uploadService.downloadTempFile(taskUuid, "processed")
        ]);

        if (rawRes.error || procRes.error) {
          throw new Error(rawRes.error || procRes.error);
        }

        setUrls({ original: rawRes.data, optimized: procRes.data });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (taskUuid) fetchModels();

    return () => {
      if (urls.original) uploadService.revokeFileUrl(urls.original);
      if (urls.optimized) uploadService.revokeFileUrl(urls.optimized);
    };
  }, [taskUuid]);

  if (loading) {
    return (
      <div className="viewer-container">
        <div className="viewer-status-msg">
          <div className="spinner"></div>
          <p>Initializing 3D Meshes...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="viewer-container">
        <div className="viewer-status-msg">
          <h3 style={{ color: "#ef4444" }}>Load Error</h3>
          <p>{error}</p>
          <button onClick={() => navigate("/dashboard")} className="logout-btn">
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="viewer-container">
      <div className="viewer-header">
        <button onClick={() => navigate("/dashboard")} className="logout-btn">
          ← Assets
        </button>
        <h2>Comparison: {taskUuid.substring(0, 8)}...</h2>
        <button 
          className="download-btn" 
          onClick={() => urls.optimized && window.open(urls.optimized)}
          disabled={!urls.optimized}
        >
          Download Result
        </button>
      </div>

      <div className="viewer-grid">
        {/* ORIGINAL VIEW */}
        <div className="canvas-wrapper">
          <span className="view-label">Original</span>
          {urls.original ? (
            <Canvas camera={{ position: [0, 0, 5] }}>
              <Suspense fallback={null}>
                <Stage environment="city" intensity={0.5} contactShadow={false}>
                  <MeshModel url={urls.original} color="#94a3b8" />
                </Stage>
              </Suspense>
              <OrbitControls />
            </Canvas>
          ) : (
            <div className="viewer-status-msg">Fetching Model...</div>
          )}
        </div>

        {/* OPTIMIZED VIEW */}
        <div className="canvas-wrapper optimized">
          <span className="view-label blue">Optimized</span>
          {urls.optimized ? (
            <Canvas camera={{ position: [0, 0, 5] }}>
              <Suspense fallback={null}>
                <Stage environment="city" intensity={0.5} contactShadow={false}>
                  <MeshModel url={urls.optimized} color="#3b82f6" />
                </Stage>
              </Suspense>
              <OrbitControls />
            </Canvas>
          ) : (
            <div className="viewer-status-msg">Processing Results...</div>
          )}
        </div>
      </div>
    </div>
  );
};