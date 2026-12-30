import React, { useEffect, useState } from "react";
import "./path.css";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import { baseUrl } from "../utils/Url";

import { Link } from "react-router-dom";
import "./imagegrid.css";

function PhotoDetails() {
  const [searchParams] = useSearchParams();

  const date = searchParams.get("date");
  const user = searchParams.get("user");
  const [photos, setPhotos] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const limit = 5;
  const handleImageClick = (imageBase64, user, uploadDate) => {
    // console.log(user, uploadDate);
    // Store the base64 image data in localStorage
    localStorage.setItem("imageBase64", imageBase64);
    localStorage.setItem("user", user);
    localStorage.setItem("uploadDate", uploadDate);
  };

  useEffect(() => {
    const fetchPhotos = async () => {
      setLoading(true);
      try {
        console.log("request");

        const res = await axios.get(
          `${baseUrl}api/photos/?user=${user}&date=${date}&limit=${limit}&skip=${
            page * limit
          }`
        );
        const limitData = await res.data;
        // console.log("limit data", limitData);
        if (limitData.length < limit) setHasMore(false);
        setPhotos((prev) => [...prev, ...limitData]);
      } catch (error) {
        console.error("Error fetching photos:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPhotos();
  }, [date, user, page]);

  const loadMore = () => {
    if (hasMore) setPage((prev) => prev + 1);
  };

  return (
    <>
      <div className="image-grid">
        {photos.map((photo) => (
          <div key={photo._id} className="image-item">
            <a
              href={`/photomap/?latitude=${photo.location.lat}&longitude=${photo.location.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                handleImageClick(
                  photo.imageBase64,
                  photo?.user,
                  photo?.uploadDate
                )
              }
            >
              <img
                src={`data:image/jpeg;base64,${photo.imageBase64}`}
                alt={photo._id}
              />
              <div className="location">
                <p>Latitude: {photo.location.lat}</p>
                <p>Longitude: {photo.location.lng}</p>
              </div>
            </a>
          </div>
        ))}
      </div>
      {loading && <div className="spinner"></div>}

      <div style={{ padding: "30px", textAlign: "center" }}>
        {hasMore ? (
          <button
            onClick={loadMore}
            style={{
              marginTop: "20px",
              padding: "10px",
              fontWeight: "600",
              borderRadius: "5px",
              borderColor: "none",
              cursor: "pointer",
            }}
          >
            Load More...
          </button>
        ) : (
          <p style={{ fontWeight: "bold" }}>No more photos to load.</p>
        )}
      </div>
    </>
  );
}

export default PhotoDetails;
