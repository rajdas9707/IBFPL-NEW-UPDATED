import React, { useState } from "react";

const cleanUploadedPhotos = (rawArray) => {
  return rawArray
    .filter((item) => item && item._id)
    .map((item) => ({
      _id: item._id?.$oid || "",
      filename: item.filename,
      contentType: item.contentType,
      imageData: item.imageData?.$binary?.base64 || "",
      location: item.location || {},
      user: (item.user || "Unknown").toUpperCase(),
      uploadDate: item.uploadDate?.$date || "",
    }));
};

const ITEMS_PER_PAGE = 10;

export default function UploadedPhotoDetals() {
  const [photos, setPhotos] = useState([]);
  const [page, setPage] = useState(1);
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setFileName(file.name);
    setLoading(true);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const rawJson = JSON.parse(event.target.result);
        const cleaned = cleanUploadedPhotos(rawJson);
        setPhotos(cleaned);
        setPage(1);
        setLoading(false);
      } catch (err) {
        alert("Invalid JSON file");
        setLoading(false);
      }
    };
    reader.readAsText(file);
  };

  const handleImageClick = (imageBase64, user, uploadDate) => {
    // console.log(user, uploadDate);
    // Store the base64 image data in localStorage
    localStorage.setItem("imageBase64", imageBase64);
    localStorage.setItem("user", user);
    localStorage.setItem("uploadDate", uploadDate);
  };

  const totalPages = Math.ceil(photos.length / ITEMS_PER_PAGE);
  const paginatedPhotos = photos.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  return (
    <div style={{ padding: "20px", fontFamily: "Arial" }}>
      {/* Upload Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "12px",
          alignItems: "center",
          marginBottom: "30px",
        }}
      >
        <input
          id="uploadInput"
          type="file"
          accept=".json"
          onChange={handleUpload}
          style={{ display: "none" }}
        />
        <label
          htmlFor="uploadInput"
          style={{
            fontSize: "28px",
            cursor: "pointer",
            padding: "10px",
            backgroundColor: "#f1f1f1",
            borderRadius: "50%",
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          }}
          title="Upload JSON"
        >
          📤
        </label>

        {fileName && (
          <span
            style={{ fontSize: "14px", color: "#666", fontStyle: "italic" }}
          >
            ✅ {fileName}
          </span>
        )}
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>

      {/* Photo Grid */}
      {/* Conditional Rendering for Spinner or Grid */}
      {loading ? (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "50vh",
          }}
        >
          <div
            style={{
              width: "60px",
              height: "60px",
              border: "6px solid #ccc",
              borderTop: "6px solid #3498db",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
            }}
          />
          <style>{`
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `}</style>
        </div>
      ) : (
        <div
          style={{
            display: "grid",

            gridTemplateColumns: "repeat(5, 1fr)",
            gap: "20px",
          }}
        >
          {paginatedPhotos.map((photo) => (
            <div
              key={photo._id}
              style={{
                border: "1px solid #ddd",
                padding: "10px",
                borderRadius: "8px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                backgroundColor: "#fff",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  width: "100%",
                  aspectRatio: "1 / 1",
                  overflow: "hidden",
                  borderRadius: "5px",
                }}
              >
                <a
                  href={`/photomap/?latitude=${photo.location.lat}&longitude=${photo.location.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    handleImageClick(
                      photo.imageData,
                      photo?.user,
                      photo?.uploadDate
                    )
                  }
                >
                  <img
                    src={`data:${photo.contentType};base64,${photo.imageData}`}
                    alt={photo.filename}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                </a>
              </div>
              <p
                style={{
                  fontWeight: "bold",
                  margin: "10px 0 5px",
                  fontSize: "14px",
                }}
              >
                {photo.filename}
              </p>
              <p style={{ fontSize: "12px", color: "#555" }}>
                📅 {new Date(photo.uploadDate).toLocaleDateString()}
                <br />
                👤 {photo.user}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {photos.length > ITEMS_PER_PAGE && (
        <div
          style={{
            marginTop: "30px",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "15px",
          }}
        >
          <button
            onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
            disabled={page === 1}
            style={{
              padding: "8px 16px",
              backgroundColor: "#eee",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            ⬅️ Previous
          </button>

          <span style={{ fontSize: "16px" }}>
            Page {page} of {totalPages}
          </span>

          <button
            onClick={() =>
              setPage((prev) => (prev < totalPages ? prev + 1 : prev))
            }
            disabled={page === totalPages}
            style={{
              padding: "8px 16px",
              backgroundColor: "#eee",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            Next ➡️
          </button>
        </div>
      )}
    </div>
  );
}
