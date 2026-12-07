"use client";

import { useRef, useState } from "react";
import Webcam from "react-webcam";
import Image from "next/image";

import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import RecognitionPanel from "@/components/RecognitionPanel";
import PredictionCard from "@/components/PredictionCard";
import ControlButtons from "@/components/ControlButtons";
import ProtectedRoute from "@/components/ProtectedRoute";

import {
  sendFrame,
  clearSentence,
  applySuggestion,
  translateText,
  speakText,
  saveHistory,
} from "@/lib/api";

export default function Recognition() {

  const webcamRef = useRef<Webcam>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const [prediction, setPrediction] = useState("Waiting...");
  const [confidence, setConfidence] = useState("--");

  const [sentence, setSentence] = useState("");
  const [currentWord, setCurrentWord] = useState("");

  const [suggestions, setSuggestions] = useState<string[]>([]);

  // ----- Multilingual Translation State -----
  const [selectedLanguage, setSelectedLanguage] = useState("en-US");
  const [translatedText, setTranslatedText] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);

  //--------------------------------------------------
  // Capture one frame
  //--------------------------------------------------

  const captureFrame = async () => {

    if (!webcamRef.current) return;

    const image = webcamRef.current.getScreenshot();

    if (!image) return;

    try {

      const result = await sendFrame(image);

      setPrediction(result.prediction ?? "-");

      setConfidence(
        result.confidence != null
          ? `${result.confidence}%`
          : "--"
      );

      // "sentence" from the backend is already the full running text
      // (SentenceBuilder.text), and "current_word" is just the tail
      // of that same text after the last space — it's a derived
      // display value, not something to append again. Re-concatenating
      // them here would duplicate the last word in the sentence.
      setSentence(result.sentence ?? "");

      setCurrentWord(result.current_word ?? "");

      setSuggestions(result.suggestions ?? []);

      // Clear any previous translation when sentence changes
      setTranslatedText("");

    } catch (err) {

      console.error("Recognition Error:", err);

    }

  };

  //--------------------------------------------------
  // Start Recognition
  //--------------------------------------------------

  const handleStart = () => {

    if (intervalRef.current) return;

    captureFrame();

    intervalRef.current = setInterval(() => {

      captureFrame();

    }, 400);

  };

  //--------------------------------------------------
  // Stop Recognition
  //--------------------------------------------------

  const handleStop = async () => {

  if (intervalRef.current) {

    clearInterval(intervalRef.current);

    intervalRef.current = null;

  }

  // Save the completed sentence to Django
  if (sentence.trim()) {

    await saveHistory(sentence);

  }

};

  //--------------------------------------------------
  // Clear
  //--------------------------------------------------

const handleClear = async () => {

  await handleStop();

  try {

    await clearSentence();

  } catch (err) {

    console.error(err);

  }

  setPrediction("Waiting...");
  setConfidence("--");

  setSentence("");
  setCurrentWord("");

  setSuggestions([]);
  setTranslatedText("");

};

  //--------------------------------------------------
  // Speak — with multilingual translation
  //--------------------------------------------------

  const handleSpeak = async () => {

    if (!sentence) return;

    setIsSpeaking(true);

    try {

      let textToSpeak = sentence;
      let speechLang = "en-US";

      // If a non-English language is selected, translate first
      if (selectedLanguage !== "en-US") {

        const result = await translateText(sentence, selectedLanguage);

        textToSpeak = result.translated_text;
        speechLang = selectedLanguage;

        // Show the translated text in the UI
        setTranslatedText(textToSpeak);

      } else {

        setTranslatedText("");

      }

      // Speak the text
      window.speechSynthesis.cancel();

      const speech = new SpeechSynthesisUtterance(textToSpeak);
      speech.lang = speechLang;

      speech.onend = () => setIsSpeaking(false);
      speech.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(speech);

    } catch (err) {

      console.error("Speak/Translation error:", err);
      setIsSpeaking(false);

    }

  };

  //--------------------------------------------------
  // Suggestion Selected
  //--------------------------------------------------

  const chooseSuggestion = async (word: string) => {

    try {

      const result = await applySuggestion(word);

      setSentence(result.sentence ?? "");

      setCurrentWord(result.current_word ?? "");

      // The apply-suggestion endpoint replaces the in-progress word,
      // so there's nothing left to suggest against until new letters
      // come in from the next recognized frame.
      setSuggestions([]);

      // Clear translation when sentence changes
      setTranslatedText("");

    } catch (err) {

      console.error(err);

    }

  };

  //--------------------------------------------------
  // UI
  //--------------------------------------------------

  return (
    <ProtectedRoute>

    <div className="flex bg-[#EEF7E8] h-screen">

      <Sidebar />

      <main className="flex-1 p-5 overflow-y-auto">

        <Topbar />

        <div className="mt-4">

          <h1 className="text-3xl font-bold text-[#2F3A2F]">
            Live Recognition
          </h1>

          <p className="text-gray-600">
            Translate sign language into text and speech.
          </p>

        </div>

        <div className="mt-4">

          <ControlButtons
            onStart={handleStart}
            onStop={handleStop}
            onSpeak={handleSpeak}
            onClear={handleClear}
            selectedLanguage={selectedLanguage}
            onLanguageChange={setSelectedLanguage}
            isSpeaking={isSpeaking}
          />

        </div>

        <div className="grid lg:grid-cols-3 gap-4 mt-4">

          <div className="lg:col-span-2">

            <RecognitionPanel
              ref={webcamRef}
            />

          </div>

          <div className="bg-white rounded-2xl shadow-lg p-4">

            <h2 className="text-xl font-bold mb-3">
              ASL Reference
            </h2>

            <Image
              src="/images/asl-chart.png"
              alt="ASL"
              width={700}
              height={700}
              className="w-full h-[330px] object-contain rounded-xl"
            />

          </div>

        </div>

        <div className="grid lg:grid-cols-3 gap-4 mt-4">

          <PredictionCard
            prediction={prediction}
            confidence={confidence}
          />

          <div className="bg-white rounded-2xl shadow-lg p-4">

            <h2 className="text-xl font-bold">
              Sentence Builder
            </h2>

            <div className="mt-4">

              <p className="text-sm text-gray-500">
                Current Word
              </p>

              <p className="text-xl font-semibold text-[#4F7A5A] min-h-[35px]">
                {currentWord || "..."}
              </p>

            </div>

            <hr className="my-4" />

            <div>

              <p className="text-sm text-gray-500">
                Sentence
              </p>

              <p className="text-2xl font-bold text-[#2F3A2F] min-h-[45px]">
                {sentence || "..."}
              </p>

            </div>

            {/* Translation Output */}
            {translatedText && (
              <>
                <hr className="my-4" />
                <div>
                  <p className="text-sm text-gray-500">
                    Translation
                  </p>
                  <p className="text-xl font-bold text-[#4F7A5A] min-h-[35px]" dir="auto">
                    {translatedText}
                  </p>
                </div>
              </>
            )}

          </div>

          <div className="bg-white rounded-2xl shadow-lg p-4">

            <h2 className="text-xl font-bold">
              Suggested Words
            </h2>

            <div className="grid grid-cols-2 gap-2 mt-4">

              {suggestions.length === 0 ? (

                <p className="text-gray-500 col-span-2">
                  No suggestions available
                </p>

              ) : (

                suggestions.map((word) => (

                  <button
                    key={word}
                    onClick={() => chooseSuggestion(word)}
                    className="bg-[#4F7A5A] text-white rounded-lg py-2 hover:bg-[#3E6247] transition"
                  >
                    {word}
                  </button>

                ))

              )}

            </div>

          </div>

        </div>

      </main>

    </div>
    </ProtectedRoute>

  );

}
