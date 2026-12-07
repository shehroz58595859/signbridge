const BASE_HOSTS = [
    process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api",
    "http://localhost:8000/api",
];


// ================================================================
// SMART HOST CACHING
// ================================================================
// Instead of trying both hosts on EVERY request (which causes
// multi-second timeouts when the first host is unreachable),
// we cache the working host after the first successful request.

let _cachedHost: string | null = null;

function getCachedHost(): string | null {
    if (_cachedHost) return _cachedHost;
    if (typeof window !== "undefined") {
        _cachedHost = sessionStorage.getItem("signbridge_api_host");
    }
    return _cachedHost;
}

function setCachedHost(host: string): void {
    _cachedHost = host;
    if (typeof window !== "undefined") {
        try { sessionStorage.setItem("signbridge_api_host", host); } catch {}
    }
}


// ================================================================
// SESSION ID
// ================================================================

function getSessionId(): string {

    if (typeof window === "undefined") {
        return "server";
    }

    const KEY = "signbridge_session_id";

    try {

        let id = localStorage.getItem(KEY);

        if (!id) {

            id =
                typeof crypto !== "undefined" && crypto.randomUUID
                    ? crypto.randomUUID()
                    : Math.random().toString(36).substring(2) +
                      Date.now().toString(36);

            localStorage.setItem(KEY, id);
        }

        return id;

    } catch {

        return "fallback-session-id";
    }
}


// ================================================================
// GET ACCESS TOKEN
// ================================================================

function getAccessToken(): string | null {

    if (typeof window === "undefined") {
        return null;
    }

    return (
        localStorage.getItem("access") ||
        sessionStorage.getItem("access")
    );
}


// ================================================================
// COMMON HEADERS
// ================================================================

function authHeaders(): Record<string, string> {

    const headers: Record<string, string> = {
        "Content-Type": "application/json",
        "X-Session-Id": getSessionId(),
    };

    const accessToken = getAccessToken();

    if (accessToken) {

        headers["Authorization"] = `Bearer ${accessToken}`;

    }

    return headers;
}


// ================================================================
// MAIN API FETCH FUNCTION (with smart host caching)
// ================================================================

export async function apiFetch(
    endpoint: string,
    options: RequestInit = {}
) {
    const path = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;

    // If we already know which host works, use it directly
    const cached = getCachedHost();
    if (cached) {
        try {
            const response = await fetch(`${cached}${path}`, {
                ...options,
                headers: {
                    ...authHeaders(),
                    ...(options.headers || {}),
                },
            });
            return response;
        } catch {
            // Cached host failed — clear and fall through to discovery
            _cachedHost = null;
            if (typeof window !== "undefined") {
                try { sessionStorage.removeItem("signbridge_api_host"); } catch {}
            }
        }
    }

    // Discovery: try each host with a short timeout
    let lastError: unknown = null;

    for (const baseHost of BASE_HOSTS) {

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 3000);

        try {
            const response = await fetch(`${baseHost}${path}`, {
                ...options,
                signal: controller.signal,
                headers: {
                    ...authHeaders(),
                    ...(options.headers || {}),
                },
            });

            clearTimeout(timeout);
            setCachedHost(baseHost);
            return response;

        } catch (err: unknown) {
            clearTimeout(timeout);
            lastError = err;
        }
    }

    throw new Error(
        "Unable to connect to server. Is Django running? " +
        "Please make sure 'python manage.py runserver 8000' " +
        "is active in your terminal."
    );
}


// ================================================================
// RECOGNITION API
// ================================================================

export async function sendFrame(image: string) {

    const response = await apiFetch("/recognize/", {

        method: "POST",

        body: JSON.stringify({
            image,
        }),

    });

    if (!response.ok) {

        const errData =
            await response.json().catch(() => ({}));

        throw new Error(
            errData.error ||
            `Server responded with status ${response.status}`
        );
    }

    return response.json();
}


export async function clearSentence() {

    const response = await apiFetch("/clear/", {

        method: "POST",

    });

    if (!response.ok) {

        throw new Error("Clear sentence failed");

    }

    return response.json();
}


export async function applySuggestion(word: string) {

    const response = await apiFetch("/apply-suggestion/", {

        method: "POST",

        body: JSON.stringify({
            word,
        }),

    });

    if (!response.ok) {

        throw new Error("Apply suggestion failed");

    }

    return response.json();
}


// ================================================================
// AUTH API
// ================================================================

export async function registerApi(payload: any) {

    const response = await apiFetch("/auth/register/", {

        method: "POST",

        body: JSON.stringify(payload),

    });

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.error || "Registration failed."
        );

    }

    return data;
}


export async function loginApi(payload: any) {

    const response = await apiFetch("/auth/login/", {

        method: "POST",

        body: JSON.stringify(payload),

    });

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.error || "Login failed."
        );

    }

    return data;
}


export async function googleAuthApi(payload: {
    access_token?: string;
    credential?: string;
}) {

    const response = await apiFetch("/auth/google/", {

        method: "POST",

        body: JSON.stringify(payload),

    });

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.error ||
            "Google authentication failed."
        );

    }

    return data;
}


export async function forgotPasswordApi(
    email: string
) {

    const response = await apiFetch(
        "/auth/forgot-password/",
        {

            method: "POST",

            body: JSON.stringify({
                email,
            }),

        }
    );

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.error ||
            "Password reset request failed."
        );

    }

    return data;
}


// ================================================================
// OTP VERIFICATION API
// ================================================================

export async function sendOtpApi(payload: {
    name: string;
    email: string;
    password: string;
    confirm_password: string;
}) {

    const response = await apiFetch("/auth/send-otp/", {

        method: "POST",

        body: JSON.stringify(payload),

    });

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.error || "Failed to send verification code."
        );

    }

    return data;
}


export async function verifyOtpApi(payload: {
    email: string;
    otp_code: string;
}) {

    const response = await apiFetch("/auth/verify-otp/", {

        method: "POST",

        body: JSON.stringify(payload),

    });

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.error || "OTP verification failed."
        );

    }

    return data;
}


// ================================================================
// PROFILE API
// ================================================================

export async function getProfile() {

    const response = await apiFetch("/profile/", {

        method: "GET",

    });

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.detail ||
            "Failed to load profile."
        );

    }

    return data;
}


export async function updateProfile(
    payload: any
) {

    const response = await apiFetch("/profile/", {

        method: "PUT",

        body: JSON.stringify(payload),

    });

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.detail ||
            data.error ||
            "Failed to update profile."
        );

    }

    return data;
}


// ================================================================
// HISTORY API
// ================================================================

export async function getHistory() {

    const response = await apiFetch("/history/", {

        method: "GET",

    });

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.detail ||
            "Failed to load recognition history."
        );

    }

    return data;
}


export async function saveHistory(
    recognizedText: string
) {

    const response = await apiFetch("/history/", {

        method: "POST",

        body: JSON.stringify({

            recognized_text: recognizedText,

        }),

    });

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.detail ||
            data.error ||
            "Failed to save recognition history."
        );

    }

    return data;
}


// ================================================================
// SETTINGS API
// ================================================================

export async function getSettings() {

    const response = await apiFetch("/settings/", {

        method: "GET",

    });

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.detail ||
            data.error ||
            "Failed to load settings."
        );

    }

    return data;
}


export async function updateSettings(
    payload: {
        speech_enabled?: boolean;
        speech_language?: string;
        confidence_threshold?: number;
        recognition_interval?: number;
        dark_mode?: boolean;
    }
) {

    const response = await apiFetch("/settings/", {

        method: "PUT",

        body: JSON.stringify(payload),

    });

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.detail ||
            data.error ||
            "Failed to update settings."
        );

    }

    return data;
}


// ================================================================
// TRANSLATION API
// ================================================================

export async function translateText(
    text: string,
    targetLanguage: string
): Promise<{ translated_text: string }> {

    const response = await apiFetch("/translate/", {

        method: "POST",

        body: JSON.stringify({
            text,
            target_language: targetLanguage,
        }),

    });

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.error ||
            data.detail ||
            "Translation failed."
        );

    }

    return data;
}


// ================================================================
// TEXT-TO-SPEECH API (gTTS — works for ALL languages)
// ================================================================

export async function speakText(
    text: string,
    language: string
): Promise<{ audio: string; content_type: string }> {

    const response = await apiFetch("/speak/", {

        method: "POST",

        body: JSON.stringify({
            text,
            language,
        }),

    });

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.error ||
            data.detail ||
            "Text-to-speech failed."
        );

    }

    return data;
}