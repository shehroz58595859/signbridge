"use client";

import {
  FaPlay,
  FaStop,
  FaVolumeUp,
  FaTrash,
  FaGlobe,
} from "react-icons/fa";

export interface Language {
  code: string;
  label: string;
  flag: string;
}

export const LANGUAGES: Language[] = [
  { code: "en-US", label: "English", flag: "🇺🇸" },
  { code: "ur-PK", label: "Urdu", flag: "🇵🇰" },
  { code: "ar-SA", label: "Arabic", flag: "🇸🇦" },
  { code: "es-ES", label: "Spanish", flag: "🇪🇸" },
  { code: "fr-FR", label: "French", flag: "🇫🇷" },
];

interface ControlButtonsProps {
  onStart: () => void;
  onStop: () => void;
  onSpeak: () => void;
  onClear: () => void;
  selectedLanguage: string;
  onLanguageChange: (code: string) => void;
  isSpeaking?: boolean;
}

export default function ControlButtons({
  onStart,
  onStop,
  onSpeak,
  onClear,
  selectedLanguage,
  onLanguageChange,
  isSpeaking,
}: ControlButtonsProps) {
  const buttonStyle =
    "border-2 border-[#4F7A5A] text-[#4F7A5A] bg-transparent font-semibold rounded-xl py-3 flex items-center justify-center gap-2 hover:bg-[#4F7A5A] hover:text-white transition-all duration-300";

  return (
    <div className="grid grid-cols-5 gap-3">

      {/* Start */}
      <button
        onClick={onStart}
        className={buttonStyle}
      >
        <FaPlay />
        Start
      </button>

      {/* Stop */}
      <button
        onClick={onStop}
        className={buttonStyle}
      >
        <FaStop />
        Stop
      </button>

      {/* Language Selector */}
      <div className="relative flex items-center">

        <FaGlobe className="absolute left-3 text-[#4F7A5A] z-10 pointer-events-none" />

        <select
          value={selectedLanguage}
          onChange={(e) => onLanguageChange(e.target.value)}
          className="w-full border-2 border-[#4F7A5A] text-[#4F7A5A] bg-transparent font-semibold rounded-xl py-3 pl-9 pr-8 appearance-none cursor-pointer hover:bg-[#4F7A5A] hover:text-white transition-all duration-300 text-center"
        >
          {LANGUAGES.map((lang) => (
            <option
              key={lang.code}
              value={lang.code}
              className="bg-white text-[#2F3A2F]"
            >
              {lang.flag} {lang.label}
            </option>
          ))}
        </select>

        <span className="absolute right-3 text-[#4F7A5A] pointer-events-none">
          ▾
        </span>

      </div>

      {/* Speak */}
      <button
        onClick={onSpeak}
        disabled={isSpeaking}
        className={`${buttonStyle} ${
          isSpeaking
            ? "opacity-60 cursor-wait"
            : ""
        }`}
      >
        <FaVolumeUp />
        {isSpeaking ? "Speaking..." : "Speak"}
      </button>

      {/* Clear */}
      <button
        onClick={onClear}
        className={buttonStyle}
      >
        <FaTrash />
        Clear
      </button>

    </div>
  );
}