"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSettings, updateSettings } from "@/lib/api";

interface SettingsData {
  speech_enabled: boolean;
  speech_language: string;
  confidence_threshold: number;
  recognition_interval: number;
  dark_mode: boolean;
}

export default function SettingsPage() {
  const router = useRouter();

  const [settings, setSettings] = useState<SettingsData>({
    speech_enabled: true,
    speech_language: "en-US",
    confidence_threshold: 70,
    recognition_interval: 400,
    dark_mode: false,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // =========================================================
  // GET SETTINGS
  // =========================================================

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    setLoading(true);
    setError("");

    try {
      const data = await getSettings();

      setSettings({
        speech_enabled: data.speech_enabled ?? true,
        speech_language: data.speech_language ?? "en-US",
        confidence_threshold:
          data.confidence_threshold ?? 70,
        recognition_interval:
          data.recognition_interval ?? 400,
        dark_mode: data.dark_mode ?? false,
      });
    } catch (err: any) {
      console.error("Settings GET error:", err);
      if (err.message && err.message.includes("not logged in")) {
        router.replace("/login");
      } else {
        setError(err.message || "Failed to load settings.");
      }
    } finally {
      setLoading(false);
    }
  }

  // =========================================================
  // CHANGE SETTINGS LOCALLY
  // IMPORTANT:
  // This does NOT save to Django.
  // =========================================================

  function updateSetting<K extends keyof SettingsData>(
    key: K,
    value: SettingsData[K]
  ) {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    // Remove old success/error message when user edits something
    setMessage("");
    setError("");
  }

  // =========================================================
  // SAVE SETTINGS
  // =========================================================

  async function saveSettings() {
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const data = await updateSettings({
        speech_enabled: settings.speech_enabled,
        speech_language: settings.speech_language,
        confidence_threshold:
          settings.confidence_threshold,
        recognition_interval:
          settings.recognition_interval,
        dark_mode: settings.dark_mode,
      });

      // Make sure UI uses the values actually returned by Django
      if (data.settings) {
        setSettings({
          speech_enabled:
            data.settings.speech_enabled ?? true,

          speech_language:
            data.settings.speech_language ?? "en-US",

          confidence_threshold:
            data.settings.confidence_threshold ?? 70,

          recognition_interval:
            data.settings.recognition_interval ?? 400,

          dark_mode:
            data.settings.dark_mode ?? false,
        });
      }

      setMessage("Settings saved successfully.");

      // Remove message after 3 seconds
      setTimeout(() => {
        setMessage("");
      }, 3000);
    } catch (err: any) {
      console.error("Settings PUT error:", err);

      setError(
        err.message || "Failed to save settings."
      );
    } finally {
      setSaving(false);
    }
  }

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <main className="min-h-screen bg-[#EEF7E8] flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-lg px-8 py-6">
          <p className="text-lg text-gray-600">
            Loading settings...
          </p>
        </div>
      </main>
    );
  }

  // =========================================================
  // PAGE
  // =========================================================

  return (
    <main
      className={`min-h-screen transition-all duration-300 ${
        settings.dark_mode
          ? "bg-[#18221A] text-white"
          : "bg-[#EEF7E8] text-[#2F3A2F]"
      }`}
    >
      <div className="max-w-5xl mx-auto px-6 py-10">

        {/* ================================================= */}
        {/* HEADER */}
        {/* ================================================= */}

        <div className="flex items-center justify-between mb-8">

          <div>
            <h1 className="text-4xl font-bold">
              Settings
            </h1>

            <p
              className={`mt-2 ${
                settings.dark_mode
                  ? "text-gray-300"
                  : "text-gray-600"
              }`}
            >
              Customize your SignBridge experience.
            </p>
          </div>

          {/* BACK BUTTON */}

          <button
            onClick={() => router.push("/dashboard")}
            className={`px-5 py-3 rounded-xl font-semibold transition ${
              settings.dark_mode
                ? "bg-gray-700 text-white hover:bg-gray-600"
                : "bg-white text-[#2F3A2F] hover:bg-gray-100 shadow"
            }`}
          >
            ← Back to Dashboard
          </button>
        </div>

        {/* ================================================= */}
        {/* SUCCESS MESSAGE */}
        {/* ================================================= */}

        {message && (
          <div className="mb-6 rounded-xl bg-green-100 border border-green-300 text-green-800 px-5 py-4">
            ✓ {message}
          </div>
        )}

        {/* ================================================= */}
        {/* ERROR MESSAGE */}
        {/* ================================================= */}

        {error && (
          <div className="mb-6 rounded-xl bg-red-100 border border-red-300 text-red-700 px-5 py-4">
            {error}
          </div>
        )}

        {/* ================================================= */}
        {/* SPEECH SETTINGS */}
        {/* ================================================= */}

        <section
          className={`rounded-2xl p-6 mb-6 shadow-sm ${
            settings.dark_mode
              ? "bg-[#243025]"
              : "bg-white"
          }`}
        >
          <h2 className="text-2xl font-bold mb-1">
            Speech Settings
          </h2>

          <p
            className={`mb-6 ${
              settings.dark_mode
                ? "text-gray-300"
                : "text-gray-500"
            }`}
          >
            Control text-to-speech behavior.
          </p>

          {/* Speech Enabled */}

          <div className="flex items-center justify-between py-4 border-b border-gray-300/30">

            <div>
              <h3 className="font-semibold text-lg">
                Speech Enabled
              </h3>

              <p
                className={`text-sm ${
                  settings.dark_mode
                    ? "text-gray-400"
                    : "text-gray-500"
                }`}
              >
                Enable or disable spoken output.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                updateSetting(
                  "speech_enabled",
                  !settings.speech_enabled
                )
              }
              className={`relative w-14 h-7 rounded-full transition ${
                settings.speech_enabled
                  ? "bg-[#4F7A5A]"
                  : "bg-gray-400"
              }`}
            >
              <span
                className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-all ${
                  settings.speech_enabled
                    ? "left-8"
                    : "left-1"
                }`}
              />
            </button>
          </div>

          {/* Speech Language */}

          <div className="pt-6">
            <label className="block font-semibold mb-2">
              Speech Language
            </label>

            <select
              value={settings.speech_language}
              onChange={(e) =>
                updateSetting(
                  "speech_language",
                  e.target.value
                )
              }
              className={`w-full rounded-xl border px-4 py-3 outline-none ${
                settings.dark_mode
                  ? "bg-[#18221A] border-gray-600 text-white"
                  : "bg-white border-gray-300 text-gray-800"
              }`}
            >
              <option value="en-US">
                English (United States)
              </option>

              <option value="en-GB">
                English (United Kingdom)
              </option>

              <option value="ur-PK">
                Urdu (Pakistan)
              </option>
            </select>
          </div>
        </section>

        {/* ================================================= */}
        {/* RECOGNITION SETTINGS */}
        {/* ================================================= */}

        <section
          className={`rounded-2xl p-6 mb-6 shadow-sm ${
            settings.dark_mode
              ? "bg-[#243025]"
              : "bg-white"
          }`}
        >
          <h2 className="text-2xl font-bold mb-1">
            Recognition Settings
          </h2>

          <p
            className={`mb-6 ${
              settings.dark_mode
                ? "text-gray-300"
                : "text-gray-500"
            }`}
          >
            Adjust how SignBridge recognizes signs.
          </p>

          {/* Confidence */}

          <div className="mb-8">

            <div className="flex justify-between mb-2">

              <label className="font-semibold">
                Confidence Threshold
              </label>

              <span className="font-bold text-[#4F7A5A]">
                {settings.confidence_threshold}%
              </span>

            </div>

            <input
              type="range"
              min="0"
              max="100"
              value={settings.confidence_threshold}
              onChange={(e) =>
                updateSetting(
                  "confidence_threshold",
                  Number(e.target.value)
                )
              }
              className="w-full accent-[#4F7A5A]"
            />

            <p
              className={`text-sm mt-2 ${
                settings.dark_mode
                  ? "text-gray-400"
                  : "text-gray-500"
              }`}
            >
              Higher values require greater confidence
              before a sign is accepted.
            </p>
          </div>

          {/* Recognition Interval */}

          <div>

            <label className="block font-semibold mb-2">
              Recognition Interval
            </label>

            <input
              type="number"
              min="100"
              value={settings.recognition_interval}
              onChange={(e) =>
                updateSetting(
                  "recognition_interval",
                  Number(e.target.value)
                )
              }
              className={`w-full rounded-xl border px-4 py-3 outline-none ${
                settings.dark_mode
                  ? "bg-[#18221A] border-gray-600 text-white"
                  : "bg-white border-gray-300 text-gray-800"
              }`}
            />

            <p
              className={`text-sm mt-2 ${
                settings.dark_mode
                  ? "text-gray-400"
                  : "text-gray-500"
              }`}
            >
              Recognition interval in milliseconds.
            </p>
          </div>
        </section>

        {/* ================================================= */}
        {/* APPEARANCE */}
        {/* ================================================= */}

        <section
          className={`rounded-2xl p-6 mb-8 shadow-sm ${
            settings.dark_mode
              ? "bg-[#243025]"
              : "bg-white"
          }`}
        >
          <h2 className="text-2xl font-bold mb-1">
            Appearance
          </h2>

          <p
            className={`mb-6 ${
              settings.dark_mode
                ? "text-gray-300"
                : "text-gray-500"
            }`}
          >
            Choose how SignBridge looks.
          </p>

          <div className="flex items-center justify-between">

            <div>
              <h3 className="font-semibold text-lg">
                Dark Mode
              </h3>

              <p
                className={`text-sm ${
                  settings.dark_mode
                    ? "text-gray-400"
                    : "text-gray-500"
                }`}
              >
                Turn dark mode on or off.
              </p>
            </div>

            {/* DARK MODE SWITCH */}

            <button
              type="button"
              onClick={() =>
                updateSetting(
                  "dark_mode",
                  !settings.dark_mode
                )
              }
              className={`relative w-14 h-7 rounded-full transition ${
                settings.dark_mode
                  ? "bg-[#4F7A5A]"
                  : "bg-gray-400"
              }`}
            >
              <span
                className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-all ${
                  settings.dark_mode
                    ? "left-8"
                    : "left-1"
                }`}
              />
            </button>
          </div>
        </section>

        {/* ================================================= */}
        {/* SAVE BUTTON */}
        {/* ================================================= */}

        <div className="flex justify-end gap-4">

          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className={`px-6 py-3 rounded-xl font-semibold transition ${
              settings.dark_mode
                ? "bg-gray-700 text-white hover:bg-gray-600"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={saveSettings}
            disabled={saving}
            className="px-8 py-3 rounded-xl bg-[#4F7A5A] text-white font-semibold shadow-lg hover:bg-[#3E6247] transition disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Settings"}
          </button>

        </div>

      </div>
    </main>
  );
}