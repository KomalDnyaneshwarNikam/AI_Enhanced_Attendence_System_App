import React, { useRef, useEffect, useState } from "react";
import * as faceapi from "@vladmandic/face-api";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

export default function CameraAttendance() {
  const navigate = useNavigate();

  const videoRef = useRef();
  const canvasRef = useRef();

  const [initializing, setInitializing] = useState(true);
  const [message, setMessage] = useState("Loading AI models... (first time takes 10-30 seconds)");
  const [faceMatcher, setFaceMatcher] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState("");

  const subjects = [
    "DWDM", "FANN", "Operating Systems", "Data Structures",
    "Computer Networks", "AI & ML", "Software Engineering",
    "CC", "Theory of Computation"
  ];

  // 🔥 LOAD MODELS + FACES
  useEffect(() => {
    const loadEverything = async () => {
      const MODEL_URL = "/models";

      await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
      await faceapi.nets.faceLandmark68TinyNet.loadFromUri(MODEL_URL);
      await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);

      try {
        const res = await api.get("/api/known-faces");
        const photos = res.data.students || [];

        if (photos.length === 0) {
          setMessage("No students registered yet");
          setInitializing(false);
          startCamera();
          return;
        }

        const labeledDescriptors = await Promise.all(
          photos.map(async (filename) => {
            const name = filename.replace(/\.(jpg|jpeg|png)$/i, "");

            try {
              const img = await faceapi.fetchImage(
                `${api.defaults.baseURL}/known_faces/${filename}`
              );

              const detection = await faceapi
                .detectSingleFace(img, new faceapi.TinyFaceDetectorOptions())
                .withFaceLandmarks(true)
                .withFaceDescriptor();

              if (detection) {
                return new faceapi.LabeledFaceDescriptors(name, [detection.descriptor]);
              }
            } catch {
              console.log("Failed:", filename);
            }

            return null;
          })
        );

        const validDescriptors = labeledDescriptors.filter(Boolean);

        if (validDescriptors.length > 0) {
          setFaceMatcher(new faceapi.FaceMatcher(validDescriptors, 0.6));
          setMessage("Ready! Select subject and click Capture");
        } else {
          setMessage("No valid student photos found");
        }

      } catch {
        setMessage("Error loading students");
      }

      setInitializing(false);
      startCamera();
    };

    loadEverything();
  }, []);

  // 🎥 START CAMERA
  const startCamera = () => {
    navigator.mediaDevices.getUserMedia({ video: true })
      .then((stream) => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      })
      .catch(() => setMessage("Camera access denied"));
  };

  // 🔥 CAPTURE FUNCTION (FIXED)
  const handleCapture = async () => {
    if (initializing || !faceMatcher) return;

    if (!selectedSubject) {
      setMessage("❌ Please select a Subject first!");
      return;
    }

    try {
      const detections = await faceapi
        .detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks(true)
        .withFaceDescriptors();

      const resized = faceapi.resizeResults(detections, {
        width: videoRef.current.videoWidth,
        height: videoRef.current.videoHeight
      });

      const ctx = canvasRef.current.getContext("2d");
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

      const names = [];

      resized.forEach((detection) => {
        const bestMatch = faceMatcher.findBestMatch(detection.descriptor);

        const isKnown = bestMatch.distance < 0.6;
        const label = isKnown ? bestMatch.label : "Unknown";

        // ✅ ONLY ADD VALID STUDENTS
        if (isKnown) {
          names.push(label);
        }

        // Draw box
        new faceapi.draw.DrawBox(detection.detection.box, {
          label: label,
          boxColor: label === "Unknown" ? "red" : "lime",
          lineWidth: 4,
          fontSize: 28,
          fontColor: "white"
        }).draw(canvasRef.current);
      });

      // ✅ REMOVE DUPLICATES
      const uniqueNames = [...new Set(names)];

      // ❌ NO VALID STUDENT
      if (uniqueNames.length === 0) {
        setMessage("❌ No registered student detected");
        return;
      }

      setMessage(`${uniqueNames.length} students marked in ${selectedSubject}`);

      // ✅ SEND CLEAN DATA
      await api.post("/ai/mark-attendance", {
        students: uniqueNames,
        subject: selectedSubject
      });

    } catch (err) {
      console.error(err);
      setMessage("Detection error. Try again.");
    }
  };

  return (
    <div style={{
      textAlign: "center",
      padding: "20px",
      background: "linear-gradient(135deg, #1e3c72, #2a5298, #4facfe)",
      color: "white",
      minHeight: "100vh"
    }}>

      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        style={{
          position: "absolute",
          top: "20px",
          left: "20px",
          background: "rgba(225,225,225,0.15)",
          backdropFilter: "blur(10px)",
          border: "none",
          borderRadius: "50%",
          width: "56px",
          height: "56px",
          cursor: "pointer"
        }}
      >
        ←
      </button>

      <h1>Live Camera Attendance</h1>

      {/* Subject */}
      <div style={{ margin: "25px 0" }}>
        <select
          value={selectedSubject}
          onChange={(e) => setSelectedSubject(e.target.value)}
          style={{
            padding: "14px 20px",
            fontSize: "18px",
            borderRadius: "12px",
            width: "320px",
            background: "#1e2937",
            color: "white"
          }}
        >
          <option value="">Select Subject</option>
          {subjects.map((sub) => (
            <option key={sub} value={sub}>{sub}</option>
          ))}
        </select>
      </div>

      <p style={{ fontSize: "18px", marginBottom: "10px" }}>
        {message}
      </p>

      <div style={{ position: "relative", display: "inline-block" }}>
        <video ref={videoRef} autoPlay muted width="720" height="540" style={{ borderRadius: "15px" }} />
        <canvas ref={canvasRef} width="720" height="540"
          style={{ position: "absolute", top: 0, left: 0 }} />
      </div>

      <br /><br />

      <button
        onClick={handleCapture}
        disabled={initializing || !faceMatcher || !selectedSubject}
        style={{
          padding: "18px 50px",
          fontSize: "22px",
          background: "#10b981",
          color: "white",
          border: "none",
          borderRadius: "15px",
          cursor: "pointer"
        }}
      >
        Capture & Mark Attendance
      </button>
    </div>
  );
}