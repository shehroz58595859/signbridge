"use client";

import Webcam from "react-webcam";
import { forwardRef } from "react";

const RecognitionPanel = forwardRef<Webcam>((props, ref) => {

  const videoConstraints = {
    width: 1280,
    height: 720,
    facingMode: "user",
  };

  return (

    <div className="bg-white rounded-2xl shadow-lg p-4">

      <h2 className="text-xl font-bold text-[#2F3A2F] mb-3">
        Live Camera
      </h2>

      <div className="overflow-hidden rounded-xl border-4 border-[#DDEFD6]">

        <Webcam
          ref={ref}
          audio={false}
          screenshotFormat="image/jpeg"
          videoConstraints={videoConstraints}
          className="w-full h-[330px] object-cover"
        />

      </div>

    </div>

  );

});

RecognitionPanel.displayName = "RecognitionPanel";

export default RecognitionPanel;