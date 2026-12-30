import React, { useState } from "react";
import axios from "axios";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "./history.css";
import { Link } from "react-router-dom";
import { dateToIst } from "../utils/dateFormat.js";
import { baseUrl } from "../utils/Url.js";

export default function History() {
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [data, setData] = useState([]);
  const [uploadedData, setUploadedData] = useState([]);
  const [error, setError] = useState("");
  const [selectedSource, setSelectedSource] = useState("ibfpl");

  const toCapitalize = (str) =>
    !str ? "" : str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!startDate || !endDate) {
      setError("Please select both start and end dates.");
      return;
    }

    try {
      const response = await axios.get(`${baseUrl}api/data`, {
        params: {
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          source: selectedSource, // <-- Send source as query param
        },
      });

      if (response.status === 200) {
        setData(response.data);
        setError("");
      }
    } catch (err) {
      setError("Error fetching data");
      setData([]);
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target.result);
        const docs = Array.isArray(json) ? json : json.data;

        if (!Array.isArray(docs)) {
          setError("Invalid file format.");
          return;
        }

        // const cleaned = docs.map((doc) => ({
        //   ...doc,
        //   _id: doc._id?.$oid || doc._id,
        //   userId: doc.userId?.$oid || doc.userId,
        //   createdAt: doc.createdAt?.$date || doc.createdAt, // <- fix here
        // }));

        const cleaned = docs
          .map((doc) => ({
            ...doc,
            _id: doc._id?.$oid || doc._id,
            userId: doc.userId?.$oid || doc.userId,
            createdAt: doc.createdAt?.$date || doc.createdAt,
          }))
          .filter((doc) => {
            const name = doc.userName?.toLowerCase();
            if (selectedSource === "smt") return name === "smt";
            if (selectedSource === "ibfpl") return name !== "smt";
            return true;
          });

        if (cleaned.length === 0) {
          setUploadedData([]);
          alert("No matching records found for selected source.");
          return;
        }

        setUploadedData(cleaned);
        setError("");
      } catch (err) {
        setError("Could not parse JSON file.");
        setUploadedData([]);
      }
    };

    reader.readAsText(file);
  };

  return (
    <div className="history-container">
      <form
        onSubmit={handleSubmit}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "row",
          gap: "12px",
          marginTop: "20px",
          flexWrap: "nowrap",
          marginBottom: "20px",
        }}
      >
        {/* Start Date Picker */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <label style={{ fontWeight: "bold" }}>Start:</label>
          <DatePicker
            selected={startDate}
            onChange={(date) => setStartDate(date)}
            dateFormat="yyyy-MM-dd"
            selectsStart
            startDate={startDate}
            endDate={endDate}
            isClearable
            className="custom-datepicker"
            style={{
              padding: "8px",
              border: "1px solid #ccc",
              borderRadius: "6px",
            }}
          />
        </div>

        {/* End Date Picker */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <label style={{ fontWeight: "bold" }}>End:</label>
          <DatePicker
            selected={endDate}
            onChange={(date) => setEndDate(date)}
            dateFormat="yyyy-MM-dd"
            selectsEnd
            startDate={startDate}
            endDate={endDate}
            minDate={startDate}
            isClearable
            className="custom-datepicker"
            style={{
              padding: "8px",
              border: "1px solid #ccc",
              borderRadius: "6px",
            }}
          />
        </div>

        {/* Data Source Checkboxes */}
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <label style={{ fontWeight: "bold" }}>Source:</label>

          <label>
            <input
              type="radio"
              name="source"
              value="ibfpl"
              checked={selectedSource === "ibfpl"}
              onChange={() => setSelectedSource("ibfpl")}
            />
            IBFPL
          </label>

          <label>
            <input
              type="radio"
              name="source"
              value="smt"
              checked={selectedSource === "smt"}
              onChange={() => setSelectedSource("smt")}
            />
            SMT
          </label>
        </div>

        {/* Fetch Button */}
        <button
          type="submit"
          style={{
            padding: "10px 16px",
            backgroundColor: "#2ecc71",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            fontWeight: "bold",
            display: "flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          📅 Fetch
        </button>

        {/* Upload Button with Icon */}
        <label
          style={{
            padding: "5px 16px",
            backgroundColor: "#3498db",
            color: "#fff",
            borderRadius: "6px",
            cursor: "pointer",
            fontWeight: "bold",
            border: "none",
            display: "flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          📤 Upload
          <input
            type="file"
            accept=".json"
            onChange={handleFileUpload}
            style={{ display: "none" }}
          />
        </label>

        {/* Populate Table Button */}
        {uploadedData.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setData(uploadedData);
              setUploadedData([]);
            }}
            style={{
              padding: "10px 16px",
              backgroundColor: "#e67e22",
              color: "#fff",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "bold",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            📊 Populate
          </button>
        )}
      </form>

      {/* Data Table */}
      <div
        style={{
          width: "80%",
          maxWidth: "100%",
          margin: "auto",
          padding: "20px",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div
          style={{
            border: "1px solid #ddd",
            borderRadius: "8px",
            overflow: "hidden",
            boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
          }}
        >
          <table
            style={{
              width: "90%",
              margin: "40px auto",
              borderCollapse: "separate",
              borderSpacing: "0 12px",
              fontFamily: "Arial, sans-serif",
              textAlign: "center",
              transition: "all 0.3s ease-in-out",
            }}
          >
            <thead>
              <tr style={{ backgroundColor: "#2c3e50", color: "#fff" }}>
                <th style={thStyle}>Date</th>
                <th style={thStyle}>Username</th>
                <th style={thStyle}>Distance (metres)</th>
                <th style={thStyle}>➤ 🗺️</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row, index) => (
                <tr
                  key={row._id || index}
                  style={{
                    backgroundColor: "#fff",
                    boxShadow: "0 2px 10px rgba(0, 0, 0, 0.05)",
                    transition: "transform 0.2s ease, box-shadow 0.2s ease",
                    borderRadius: "8px",
                    cursor: "pointer",
                    textAlign: "center",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "scale(1.01)";
                    e.currentTarget.style.boxShadow =
                      "0 4px 14px rgba(0, 0, 0, 0.15)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "scale(1)";
                    e.currentTarget.style.boxShadow =
                      "0 2px 10px rgba(0, 0, 0, 0.05)";
                  }}
                >
                  <td style={tdStyle}>{dateToIst(row?.createdAt)}</td>
                  <td style={tdStyle}>
                    {toCapitalize(row?.userName) ?? "Unknown"}
                  </td>
                  <td style={tdStyle}>{Math.floor(row?.distance ?? 0)}</td>
                  <td style={tdStyle}>
                    {Array.isArray(row?.points) && row.points.length > 0 ? (
                      <Link
                        to="/path"
                        state={{
                          points: row.points,
                          userName: row.userName,
                          date: row.createdAt,
                        }}
                        style={{
                          color: "#3498db",
                          fontWeight: "bold",
                          textDecoration: "none",
                          transition: "color 0.3s",
                        }}
                        onMouseEnter={(e) => (e.target.style.color = "#1d6fa5")}
                        onMouseLeave={(e) => (e.target.style.color = "#3498db")}
                      >
                        View Map
                      </Link>
                    ) : (
                      <span style={{ color: "#aaa" }}>No movement done</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Styles
const thStyle = {
  padding: "12px 18px",
  fontSize: "16px",
  borderBottom: "2px solid #ddd",
};

const tdStyle = {
  padding: "14px 18px",
  fontSize: "15px",
  color: "#2c3e50",
  borderBottom: "1px solid #eee",
  backgroundColor: "#fff",
};
