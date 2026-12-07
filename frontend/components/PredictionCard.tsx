"use client";

interface PredictionCardProps {
  prediction: string;
  confidence: string;
}

export default function PredictionCard({
  prediction,
  confidence,
}: PredictionCardProps) {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">

      <h2 className="text-2xl font-bold text-[#2F3A2F]">
        Prediction
      </h2>

      <div className="mt-8">

        <h1 className="text-6xl font-bold text-[#4F7A5A]">
          {prediction}
        </h1>

        <p className="mt-4 text-gray-600">
          Confidence
        </p>

        <h2 className="text-3xl font-bold mt-2">
          {confidence}
        </h2>

      </div>

    </div>
  );
}