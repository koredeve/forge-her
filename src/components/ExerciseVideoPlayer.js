"use client";
import React, { useState, useRef, useEffect } from "react";

const HER_VIDEOS = {
  vacuum: "/videos/vacuum.mp4",
  deadbug: "/videos/deadbug.mp4",
  hipdip: "/videos/hipdip.mp4",
  flutter: "/videos/flutter.mp4",
  situp: "/videos/situp.mp4",
  birddog: "/videos/birddog.mp4",
  twist: "/videos/russiantwist.mp4",
  russiantwist: "/videos/russiantwist.mp4",
  sidep: "/videos/sidep.mp4",
  glutebridge: "/videos/glutebridge.mp4",
  donkey: "/videos/donkey.mp4",
  hydrant: "/videos/hydrant.mp4",
  clamshell: "/videos/clamshell.mp4",
  curtsy: "/videos/curtsy.mp4",
  frogpump: "/videos/frogpump.mp4",
  bulg: "/videos/bulg.mp4",
  squat: "/videos/squat.mp4",
  calf: "/videos/calf.mp4",
  chestprayer: "/videos/chestprayer.mp4",
  inclinepush: "/videos/inclinepush.mp4",
  pushup: "/videos/pushup.mp4",
  kneepush: "/videos/kneepush.mp4",
  tricepdip: "/videos/tricepdip.mp4",
  shouldertap: "/videos/shouldertap.mp4",
  pikepush: "/videos/pikepush.mp4",
  doorwayrow: "/videos/doorwayrow.mp4",
  flye: "/videos/flye.mp4",
  cobra: "/videos/cobra.mp4",
  plank: "/videos/plank.mp4",
  wallslide: "/videos/wallslide.mp4",
  superman: "/videos/superman.mp4",
  downdog: "/videos/dog.mp4",
  dog: "/videos/dog.mp4",
  default: "/videos/pushup.mp4"
};

const HER_IMAGES = {
  vacuum: "/reference/vacuum.jpg",
  deadbug: "/reference/deadbug.jpg",
  hipdip: "/reference/hipdip.jpg",
  flutter: "/reference/flutter.jpg",
  situp: "/reference/situp.jpg",
  birddog: "/reference/birddog.jpg",
  russiantwist: "/reference/russiantwist.jpg",
  plank: "/reference/plank.jpg",
  sidep: "/reference/sidep.jpg",
  glutebridge: "/reference/glutebridge.jpg",
  donkey: "/reference/donkey.jpg",
  hydrant: "/reference/hydrant.jpg",
  clamshell: "/reference/clamshell.jpg",
  curtsy: "/reference/curtsy.jpg",
  frogpump: "/reference/frogpump.jpg",
  bulg: "/reference/bulg.jpg",
  squat: "/reference/squat.jpg",
  calf: "/reference/calf.jpg",
  chestprayer: "/reference/chestprayer.jpg",
  inclinepush: "/reference/inclinepush.jpg",
  pushup: "/reference/pushup.jpg",
  kneepush: "/reference/kneepush.jpg",
  tricepdip: "/reference/tricepdip.jpg",
  shouldertap: "/reference/shouldertap.jpg",
  pikepush: "/reference/pikepush.jpg",
  doorwayrow: "/reference/doorwayrow.jpg",
  flye: "/reference/flye.jpg",
  cobra: "/reference/cobra.jpg",
  wallslide: "/reference/wallslide.jpg",
  superman: "/reference/superman.jpg",
  dog: "/reference/dog.jpg",
  default: "/reference/pushup.jpg"
};

export default function ExerciseVideoPlayer({ exerciseId, exerciseName }) {
  return (
    <ExerciseVideoPlayerInner
      key={exerciseId}
      exerciseId={exerciseId}
      exerciseName={exerciseName}
    />
  );
}

function ExerciseVideoPlayerInner({ exerciseId, exerciseName }) {
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showPhoto, setShowPhoto] = useState(false);
  const videoRef = useRef(null);

  const videoSrc = HER_VIDEOS[exerciseId] || HER_VIDEOS.default;
  const imageSrc = HER_IMAGES[exerciseId] || HER_IMAGES.default;

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate, showPhoto]);

  const toggleSpeed = () => {
    const nextRate = playbackRate === 1 ? 0.5 : 1;
    setPlaybackRate(nextRate);
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  return (
    <div
      style={{
        position: "relative",
        background: "#09070c",
        borderRadius: "14px",
        overflow: "hidden",
        border: "1px solid var(--ln)",
        marginTop: "14px"
      }}
    >
      {showPhoto ? (
        <div style={{ position: "relative", width: "100%", height: "clamp(190px, 28vh, 250px)" }}>
          <img
            src={imageSrc}
            alt={exerciseName || "Biomechanical Reference"}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block"
            }}
          />
          <div
            style={{
              position: "absolute",
              top: "10px",
              left: "10px",
              background: "rgba(12, 10, 15, 0.85)",
              padding: "4px 10px",
              borderRadius: "8px",
              fontSize: "11px",
              color: "var(--acc)",
              fontWeight: 700
            }}
          >
            Reference Form Photo
          </div>
        </div>
      ) : (
        <video
          ref={videoRef}
          src={videoSrc}
          poster={imageSrc}
          autoPlay
          loop
          muted
          playsInline
          onClick={togglePlay}
          style={{
            width: "100%",
            height: "clamp(190px, 28vh, 250px)",
            display: "block",
            objectFit: "cover",
            cursor: "pointer"
          }}
        />
      )}

      {/* Accessible Controls Bar */}
      <div
        style={{
          position: "absolute",
          bottom: "10px",
          left: "10px",
          right: "10px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "8px",
          background: "rgba(12, 10, 15, 0.82)",
          backdropFilter: "blur(10px)",
          padding: "6px 10px",
          borderRadius: "10px",
          border: "1px solid rgba(255, 255, 255, 0.1)"
        }}
      >
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          {!showPhoto && (
            <button
              type="button"
              onClick={togglePlay}
              style={{
                background: "none",
                border: "none",
                color: "var(--tx)",
                fontSize: "12.5px",
                cursor: "pointer",
                fontWeight: 700,
                padding: "2px 4px"
              }}
            >
              {isPlaying ? "Pause" : "Play"}
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowPhoto((prev) => !prev)}
            style={{
              background: showPhoto ? "var(--acc)" : "rgba(255,255,255,0.1)",
              color: showPhoto ? "#0c0a0f" : "var(--tx)",
              border: "none",
              borderRadius: "6px",
              padding: "4px 9px",
              fontSize: "11.5px",
              fontWeight: 700,
              cursor: "pointer"
            }}
          >
            {showPhoto ? "Video Loop" : "Form Photo"}
          </button>
        </div>

        <button
          type="button"
          onClick={toggleSpeed}
          disabled={showPhoto}
          className="mono-num"
          style={{
            background: playbackRate === 0.5 && !showPhoto ? "var(--acc)" : "rgba(255,255,255,0.1)",
            color: playbackRate === 0.5 && !showPhoto ? "#0c0a0f" : "var(--tx)",
            border: "none",
            borderRadius: "6px",
            padding: "4px 9px",
            fontSize: "11.5px",
            fontWeight: 700,
            cursor: showPhoto ? "default" : "pointer",
            opacity: showPhoto ? 0.5 : 1
          }}
        >
          {playbackRate === 0.5 ? "0.5x Slow" : "1.0x"}
        </button>
      </div>
    </div>
  );
}
