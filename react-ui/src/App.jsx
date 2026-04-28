import { useState } from "react";
import "./App.css";

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setResult(null);
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    setLoading(false);

    const input = document.querySelector(".file-input");
    if (input) input.value = "";
  };

  const fileToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });

  const handlePredict = async () => {
    if (!selectedFile) {
      alert("Please select an image first.");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const image_b64 = await fileToBase64(selectedFile);

      const response = await fetch(
        "https://en0m67ogoj.execute-api.eu-west-2.amazonaws.com/predict",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ image_b64 }),
        }
      );

      const data = await response.json();

      const parsed = data.body
        ? typeof data.body === "string"
          ? JSON.parse(data.body)
          : data.body
        : data;

      setResult(parsed);
    } catch (error) {
      console.error("API error:", error);
      alert("API call failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <div className="card">
        <div className="header">
          <div className="icon">♻️</div>
          <h1>Smart Waste Classification</h1>
          <p className="subtitle">
            Upload a waste image and classify it using a serverless AI system.
          </p>
        </div>

        <label className="upload-box">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="file-input"
          />
          <span>{selectedFile ? selectedFile.name : "Choose an image"}</span>
        </label>

        {previewUrl && (
          <div className="preview-section">
            <h2>Image Preview</h2>
            <img src={previewUrl} alt="Preview" className="preview-image" />
          </div>
        )}

        <div className="button-row">
          <button
            onClick={handlePredict}
            disabled={loading}
            className="predict-btn"
          >
            {loading ? "Predicting..." : "Predict"}
          </button>

          <button onClick={handleReset} className="reset-btn">
            Reset
          </button>
        </div>

        {result && (
          <div className="result-box">
            <h2>Prediction Result</h2>
            <p>
              <strong>Class:</strong> {result.predicted_class}
            </p>
            <p>
              <strong>Confidence:</strong>{" "}
              {(result.confidence * 100).toFixed(2)}%
            </p>
            {result.note && (
              <p>
                <strong>Note:</strong> {result.note}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;