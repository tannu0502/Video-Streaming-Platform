import React, { useState, useEffect } from "react";
import Slider from "react-slick";
import VideoPlayer from "./VideoPlayer";
import "./NetflixHome.css";

const NetflixHome = () => {
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [username, setUsername] = useState("Guest");
  const [videos, setVideos] = useState([]);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser?.username) {
      setUsername(storedUser.username);
    }
  }, []);

  useEffect(() => {
    fetch("http://localhost:8080/api/videos")
      .then((res) => res.json())
      .then((data) => setVideos(data))
      .catch((err) => console.error("Error fetching videos:", err));
  }, []);

  const sliderSettings = {
    dots: false,
    infinite: false,
    speed: 500,
    slidesToShow: 4,
    slidesToScroll: 2,
    arrows: true,
    responsive: [
      { breakpoint: 1024, settings: { slidesToShow: 3, slidesToScroll: 2 } },
      { breakpoint: 768, settings: { slidesToShow: 2, slidesToScroll: 1 } },
      { breakpoint: 480, settings: { slidesToShow: 1, slidesToScroll: 1 } },
    ],
  };

  // Group videos by category and filter by search term
  const groupedCategories = videos.reduce((acc, video) => {
    if (video.title.toLowerCase().includes(searchTerm.toLowerCase())) {
      if (!acc[video.category]) {
        acc[video.category] = [];
      }
      acc[video.category].push(video);
    }
    return acc;
  }, {});

  return (
    <div className="netflix-home">
      <h2 className="welcome-message">👋 Welcome, {username}</h2>
      <h1 className="banner-title">🎬 Airtel Originals</h1>
      <p className="banner-subtitle">
        Watch stunning free videos powered by HLS technology
      </p>

      <input
        className="search-input"
        type="text"
        placeholder="Search by title..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      {Object.keys(groupedCategories).length === 0 ? (
        <p className="no-results">No results found</p>
      ) : (
        Object.keys(groupedCategories).map((category) => (
          <div key={category} className="category">
            <h2>{category}</h2>
            <Slider {...sliderSettings}>
              {groupedCategories[category].map((video, idx) => (
                <div
                  key={idx}
                  className="video-card"
                  onClick={() => setSelectedVideo(video)}
                >
                  <img src={video.thumbnailUrl} alt={video.title} />
                  <div className="card-overlay">
                    <h3>{video.title}</h3>
                  </div>
                </div>
              ))}
            </Slider>
          </div>
        ))
      )}

      {selectedVideo && (
        <div
          className="fullscreen-player"
          onClick={() => setSelectedVideo(null)}
        >
          <div
            className="player-container"
            onClick={(e) => e.stopPropagation()}
          >
            <VideoPlayer
              src={selectedVideo.hlsUrl}
              onBack={() => setSelectedVideo(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default NetflixHome;
