import { useEffect, useState } from "react";
import axios from "axios";

const API_BASE = "http://localhost:8080/api";
const MAX_CHARS = 500;

const DEFAULT_VOICES = [
  { id: "en-US-female", language: "en-US", label: "English (Female)" },
  { id: "en-US-male", language: "en-US", label: "English (Male)" },
  { id: "hi-IN-female", language: "hi-IN", label: "Hindi (Female)" },
  { id: "hi-IN-male", language: "hi-IN", label: "Hindi (Male)" },
];

function App() {
  const [text, setText] = useState("");
  const [voices, setVoices] = useState(DEFAULT_VOICES);
  const [language, setLanguage] = useState("en-US");
  const [voice, setVoice] = useState("en-US-female");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [responseMsg, setResponseMsg] = useState("");
  const [audioUrl, setAudioUrl] = useState("");

  // 1. Page load hone par backend se voices fetch karo
  useEffect(() => {
    const fetchVoices = async () => {
      try {
        const res = await axios.get("http://localhost:8080/api/voices");
        setVoices(res.data);

        // Pehli language aur voice automatically select ho jayegi
        if (res.data.length > 0) {
          setLanguage(res.data[0].language);
          setVoice(res.data[0].id);
        }
      } catch (err) {
        setError("Backend se voices nahi aa paayin. Check karo backend chal raha hai.");
      }
    };

    fetchVoices();
  }, []);
  // Backend se aayi hui unique languages (en-US, hi-IN)
  const languages = [...new Set(voices.map((v) => v.language))];

  // Jo language selected hai, sirf uski voices dikhao
  const filteredVoices = voices.filter((v) => v.language === language);

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    setLanguage(newLang);
    const firstVoice = voices.find((v) => v.language === newLang);
    setVoice(firstVoice ? firstVoice.id : "");
  };

  // Word count helper
  const wordCount = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;

  // 2. Generate Speech button handler
  const handleGenerate = async (e) => {
    e.preventDefault();
    setError("");
    setResponseMsg("");
    setAudioUrl("");

    if (!text.trim()) {
      setError("Please enter some text before generating speech.");
      return;
    }

    if (text.length > MAX_CHARS) {
      setError(`Text cannot exceed ${MAX_CHARS} characters.`);
      return;
    }

    if (!language || !voice) {
      setError("Please select a language and voice.");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(
        `${API_BASE}/tts`,
        {
          text: text.trim(),
          language,
          voice,
        },
        {
          responseType: "blob",
        }
      );

      const url = URL.createObjectURL(res.data);
      setAudioUrl(url);
      setResponseMsg("Audio generated successfully!");
    } catch (err) {
      if (err.response && err.response.data) {
        setError(err.response.data.message || "Invalid request. Please check your input.");
      } else {
        setError("Backend server se connect nahi ho paya.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setText("");
    setError("");
    setResponseMsg("");
    setAudioUrl("");
  };

  

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.heading}>Text-to-Speech App</h1>

        <form onSubmit={handleGenerate}>
          <label style={styles.label}>Enter your text:</label>
          <textarea
            rows="6"
            value={text}
            maxLength={MAX_CHARS}
            onChange={(e) => setText(e.target.value)}
            placeholder="Hello! Welcome to the Text-to-Speech App."
            style={styles.textarea}
          />

          <div style={styles.counterRow}>
            <span>Words: {wordCount}</span>
            <span>
              Characters: {text.length}/{MAX_CHARS}
            </span>
          </div>

          <div style={styles.row}>
            <div style={styles.field}>
              <label style={styles.label}>Language:</label>
              <select value={language} onChange={handleLanguageChange} style={styles.select}>
                {languages.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Voice:</label>
              <select value={voice} onChange={(e) => setVoice(e.target.value)} style={styles.select}>
                {filteredVoices.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && <div style={styles.error}>{error}</div>}
          {responseMsg && <div style={styles.success}>{responseMsg}</div>}

          <div style={styles.buttonRow}>
            <button type="submit" disabled={loading} style={styles.primaryBtn}>
              {loading ? "Generating..." : "Generate Speech"}
            </button>
            <button type="button" onClick={handleClear} style={styles.secondaryBtn}>
              Clear
            </button>
          </div>
        </form>

        {audioUrl && (
          <div style={styles.audioBox}>
            <h3 style={{ marginTop: 0 }}>Generated Audio</h3>
            <audio controls src={audioUrl} style={{ width: "100%" }} />
            <a href={audioUrl} download="speech.mp3" style={styles.downloadBtn}>
              Download Audio
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#f3f4f6",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
    fontFamily: "system-ui, sans-serif",
  },
  card: {
    width: "100%",
    maxWidth: "560px",
    backgroundColor: "#ffffff",
    padding: "28px",
    borderRadius: "12px",
    boxShadow: "0 4px 14px rgba(0,0,0,0.08)",
  },
  heading: {
    textAlign: "center",
    marginTop: 0,
    marginBottom: "20px",
    color: "#111827",
  },
  label: {
    display: "block",
    fontWeight: "600",
    marginBottom: "6px",
    color: "#374151",
  },
  textarea: {
    width: "100%",
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #d1d5db",
    fontSize: "15px",
    resize: "vertical",
    boxSizing: "border-box",
  },
  counterRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "13px",
    color: "#6b7280",
    marginTop: "6px",
    marginBottom: "16px",
  },
  row: {
    display: "flex",
    gap: "12px",
    marginBottom: "16px",
  },
  field: {
    flex: 1,
  },
  select: {
    width: "100%",
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid #d1d5db",
    fontSize: "14px",
    backgroundColor: "#ffffff",
    color: "#111827",
  },
  buttonRow: {
    display: "flex",
    gap: "10px",
    marginTop: "12px",
  },
  primaryBtn: {
    flex: 1,
    padding: "12px",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
  },
  secondaryBtn: {
    padding: "12px 18px",
    backgroundColor: "#e5e7eb",
    color: "#111827",
    border: "none",
    borderRadius: "8px",
    fontSize: "15px",
    cursor: "pointer",
  },
  error: {
    backgroundColor: "#fee2e2",
    color: "#991b1b",
    padding: "10px 12px",
    borderRadius: "8px",
    marginBottom: "12px",
    fontSize: "14px",
  },
  success: {
    backgroundColor: "#dcfce7",
    color: "#166534",
    padding: "10px 12px",
    borderRadius: "8px",
    marginBottom: "12px",
    fontSize: "14px",
  },
  audioBox: {
    marginTop: "24px",
    paddingTop: "16px",
    borderTop: "1px solid #e5e7eb",
  },
  downloadBtn: {
    display: "inline-block",
    marginTop: "12px",
    padding: "10px 16px",
    backgroundColor: "#059669",
    color: "#ffffff",
    textDecoration: "none",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "600",
  },
};

export default App;