import { Link } from "react-router-dom";
import "./imagegrid.css";

const ImageGrid = ({ photos, hasMore, loadMore }) => {
  const handleImageClick = (imageBase64) => {
    // Store the base64 image data in localStorage
    localStorage.setItem("imageBase64", imageBase64);
  };
  return (
    <>
      <div className="image-grid">
        {photos.map((photo) => (
          <div key={photo._id} className="image-item">
            <Link
              to={`/photomap/?latitude=${photo.location.lat}&longitude=${photo.location.lng}`}
              onClick={() => handleImageClick(photo.imageBase64)}
            >
              <img
                src={`data:image/jpeg;base64,${photo.imageBase64}`}
                alt={photo._id}
              />
              <div className="location">
                <p>Latitude: {photo.location.lat}</p>
                <p>Longitude: {photo.location.lng}</p>
              </div>
            </Link>
          </div>
        ))}
      </div>
      {hasMore ? (
        <button onClick={loadMore} style={{ marginTop: "20px" }}>
          Load More
        </button>
      ) : (
        <p>No more photos to load.</p>
      )}
    </>
  );
};

export default ImageGrid;
