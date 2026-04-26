import { useState, useRef, useCallback } from "react";

const CLASSIFY_URL = "http://localhost:8000/api/v1/classify-waste-batch";
const SUBMIT_URL = "http://localhost:8000/api/v1/users/calculate-reward";

function formatSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function toBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(",")[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

function StepDots({ step }) {
    return (
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 24 }}>
            {[1, 2, 3].map((s) => (
                <div key={s} style={{ display: "flex", alignItems: "center", flex: s < 3 ? 1 : "none" }}>
                    <div
                        style={{
                            width: 10,
                            height: 10,
                            borderRadius: "50%",
                            background:
                                step > s ? "#97C459" : step === s ? "#639922" : "#d1d5db",
                            transition: "background 0.3s",
                            flexShrink: 0,
                        }}
                    />
                    {s < 3 && (
                        <div
                            style={{
                                flex: 1,
                                height: 1,
                                background: step > s ? "#97C459" : "#e5e7eb",
                                transition: "background 0.3s",
                                marginLeft: 6,
                            }}
                        />
                    )}
                </div>
            ))}
        </div>
    );
}

function FileItem({ file, onRemove }) {
    const [preview, setPreview] = useState(() => URL.createObjectURL(file));

    return (
        <div
            style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                background: "#fff",
                border: "0.5px solid #e5e7eb",
                borderRadius: 8,
                padding: "8px 10px",
            }}
        >
            <img
                src={preview}
                alt=""
                style={{ width: 38, height: 38, borderRadius: 4, objectFit: "cover", flexShrink: 0 }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
                <div
                    style={{
                        fontSize: 13,
                        fontWeight: 500,
                        color: "#111827",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                    }}
                >
                    {file.name}
                </div>
                <div style={{ fontSize: 11, color: "#6b7280" }}>{formatSize(file.size)}</div>
            </div>
            <button
                onClick={onRemove}
                style={{
                    background: "none",
                    border: "none",
                    color: "#9ca3af",
                    cursor: "pointer",
                    fontSize: 16,
                    padding: "2px 6px",
                    borderRadius: 4,
                    lineHeight: 1,
                }}
                aria-label="Remove file"
            >
                ✕
            </button>
        </div>
    );
}

function Spinner() {
    return (
        <span
            style={{
                display: "inline-block",
                width: 14,
                height: 14,
                border: "2px solid rgba(255,255,255,0.35)",
                borderTopColor: "#fff",
                borderRadius: "50%",
                animation: "spin 0.7s linear infinite",
                verticalAlign: "middle",
                marginRight: 6,
            }}
        />
    );
}

export default function WasteClassifier() {
    const [files, setFiles] = useState([]);
    const [isDragging, setIsDragging] = useState(false);
    const [step, setStep] = useState(1);

    const [classifying, setClassifying] = useState(false);
    const [classifyError, setClassifyError] = useState("");
    const [garbageRating, setGarbageRating] = useState(null);

    const [userId, setUserId] = useState("");
    const [weight, setWeight] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");
    const [result, setResult] = useState(null);

    const fileInputRef = useRef();

    const addFiles = useCallback((newFiles) => {
        const images = Array.from(newFiles).filter((f) => f.type.startsWith("image/"));
        setFiles((prev) => [...prev, ...images]);
    }, []);

    const removeFile = (idx) => setFiles((prev) => prev.filter((_, i) => i !== idx));

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        addFiles(e.dataTransfer.files);
    };

    const handleClassify = async () => {
        setClassifying(true);
        setClassifyError("");
        try {
            const images = await Promise.all(files.map(toBase64));
            const res = await fetch(CLASSIFY_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ images }),
            });
            if (!res.ok) throw new Error(`Server error ${res.status}`);
            const data = await res.json();
            setGarbageRating(data.garbageRating);
            setStep(2);
        } catch (err) {
            setClassifyError(err.message || "Classification failed. Is the server running?");
        } finally {
            setClassifying(false);
        }
    };

    const handleSubmit = async () => {
        setSubmitting(true);
        setSubmitError("");
        try {
            const res = await fetch(SUBMIT_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    user_id: userId.trim(),
                    garbage_weight: parseFloat(weight),
                    garbage_score: garbageRating,
                }),
            });
            if (!res.ok) throw new Error(`Server error ${res.status}`);
            const data = await res.json();
            if (data.final_points) {
                setResult(data.final_points);
                setStep(3);
            } else {
                setSubmitError("points not added");
            }
        } catch (err) {
            setSubmitError(err.message || "Verification failed. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    const canSubmit = userId.trim() && weight && parseFloat(weight) > 0;

    return (
        <div
            style={{
                maxWidth: 480,
                margin: "0 auto",
                padding: "2rem 1rem",
                fontFamily: "'DM Sans', sans-serif",
            }}
        >
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: none; }
        }
        .fade-up { animation: fadeUp 0.3s ease both; }
        .drop-zone-hover { border-color: #639922 !important; background: #f0f7e6 !important; }
        .btn-primary:hover:not(:disabled) { opacity: 0.87; }
        .btn-primary:active:not(:disabled) { transform: scale(0.98); }
      `}</style>

            <div style={{ marginBottom: 6 }}>
                <h1 style={{ fontSize: 22, fontWeight: 600, color: "#111827", margin: 0 }}>
                    Waste Classifier
                </h1>
                <p style={{ fontSize: 13, color: "#6b7280", marginTop: 4 }}>
                    Upload waste images, get a rating, and earn rewards
                </p>
            </div>

            <div style={{ marginTop: 20 }}>
                <StepDots step={step} />
            </div>

            {/* ── Step 1: Upload ── */}
            <div
                style={{
                    background: "#fff",
                    border: "0.5px solid #e5e7eb",
                    borderRadius: 12,
                    padding: "1.25rem",
                    marginBottom: 12,
                }}
            >
                <div
                    style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af", letterSpacing: "0.06em", marginBottom: 12 }}
                >
                    STEP 1 — UPLOAD IMAGES
                </div>

                {/* Drop zone */}
                <div
                    className={isDragging ? "drop-zone-hover" : ""}
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    style={{
                        border: "1.5px dashed #d1d5db",
                        borderRadius: 8,
                        padding: "28px 16px",
                        textAlign: "center",
                        cursor: "pointer",
                        background: "#f9fafb",
                        transition: "border-color 0.15s, background 0.15s",
                        userSelect: "none",
                    }}
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        style={{ display: "none" }}
                        onChange={(e) => addFiles(e.target.files)}
                    />
                    <div style={{ fontSize: 22, marginBottom: 8 }}>🖼</div>
                    <div style={{ fontSize: 13, color: "#374151" }}>
                        <span style={{ fontWeight: 500 }}>Choose images</span> or drag & drop
                    </div>
                    <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 4 }}>
                        JPG, PNG, WEBP
                    </div>
                </div>

                {/* File list */}
                {files.length > 0 && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 12 }}>
                        {files.map((f, i) => (
                            <FileItem key={`${f.name}-${i}`} file={f} onRemove={() => removeFile(i)} />
                        ))}
                    </div>
                )}

                {classifyError && (
                    <div style={{ fontSize: 12, color: "#b91c1c", marginTop: 8 }}>{classifyError}</div>
                )}

                <button
                    className="btn-primary"
                    disabled={files.length === 0 || classifying || step > 1}
                    onClick={handleClassify}
                    style={{
                        marginTop: 12,
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "9px 18px",
                        background: step > 1 ? "#1D9E75" : "#639922",
                        color: "#fff",
                        border: "none",
                        borderRadius: 8,
                        fontSize: 14,
                        fontWeight: 500,
                        cursor: files.length === 0 || classifying ? "not-allowed" : "pointer",
                        opacity: files.length === 0 && !classifying ? 0.45 : 1,
                        transition: "opacity 0.15s, transform 0.1s",
                        fontFamily: "inherit",
                    }}
                >
                    {classifying && <Spinner />}
                    {step > 1 ? "Classified ✓" : classifying ? "Classifying…" : "Classify waste"}
                </button>
            </div>

            {/* ── Step 2: Details ── */}
            <div
                className={step >= 2 ? "fade-up" : ""}
                style={{
                    background: "#fff",
                    border: "0.5px solid #e5e7eb",
                    borderRadius: 12,
                    padding: "1.25rem",
                    marginBottom: 12,
                    opacity: step >= 2 ? 1 : 0.4,
                    pointerEvents: step >= 2 ? "auto" : "none",
                    transition: "opacity 0.3s",
                }}
            >
                <div
                    style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af", letterSpacing: "0.06em", marginBottom: 12 }}
                >
                    STEP 2 — ENTER DETAILS
                </div>

                {garbageRating !== null && (
                    <div
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            background: "#E1F5EE",
                            color: "#0F6E56",
                            borderRadius: 8,
                            padding: "6px 12px",
                            fontSize: 13,
                            fontWeight: 500,
                            marginBottom: 14,
                        }}
                    >
                        ♻ Garbage rating: <strong>{garbageRating}</strong>
                    </div>
                )}

                <div style={{ marginBottom: 14 }}>
                    <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#374151", marginBottom: 5 }}>
                        User ID
                    </label>
                    <input
                        type="text"
                        value={userId}
                        onChange={(e) => setUserId(e.target.value)}
                        placeholder="e.g. USR-00123"
                        disabled={step < 2 || step > 2}
                        style={{
                            width: "100%",
                            border: "0.5px solid #d1d5db",
                            borderRadius: 8,
                            padding: "8px 12px",
                            fontSize: 14,
                            color: "#111827",
                            background: "#fff",
                            outline: "none",
                            fontFamily: "inherit",
                            boxSizing: "border-box",
                        }}
                    />
                </div>

                <div style={{ marginBottom: 14 }}>
                    <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#374151", marginBottom: 5 }}>
                        Weight of waste (kg)
                    </label>
                    <input
                        type="number"
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        placeholder="e.g. 2.5"
                        min="0"
                        step="0.1"
                        disabled={step < 2 || step > 2}
                        style={{
                            width: "100%",
                            border: "0.5px solid #d1d5db",
                            borderRadius: 8,
                            padding: "8px 12px",
                            fontSize: 14,
                            color: "#111827",
                            background: "#fff",
                            outline: "none",
                            fontFamily: "inherit",
                            boxSizing: "border-box",
                        }}
                    />
                    <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 4 }}>
                        Approximate weight in kilograms
                    </div>
                </div>

                {submitError && (
                    <div style={{ fontSize: 12, color: "#b91c1c", marginBottom: 8 }}>{submitError}</div>
                )}

                <button
                    className="btn-primary"
                    disabled={!canSubmit || submitting || step !== 2}
                    onClick={handleSubmit}
                    style={{
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "9px 18px",
                        background: step > 2 ? "#1D9E75" : "#639922",
                        color: "#fff",
                        border: "none",
                        borderRadius: 8,
                        fontSize: 14,
                        fontWeight: 500,
                        cursor: !canSubmit || submitting ? "not-allowed" : "pointer",
                        opacity: !canSubmit && step === 2 ? 0.45 : 1,
                        transition: "opacity 0.15s, transform 0.1s",
                        fontFamily: "inherit",
                    }}
                >
                    {submitting && <Spinner />}
                    {step > 2 ? "Verified ✓" : submitting ? "Verifying…" : "Verify Deposit"}
                </button>
            </div>

            {/* ── Step 3: Result ── */}
            {result !== null && (
                <div
                    className="fade-up"
                    style={{
                        background: "#FAEEDA",
                        border: "0.5px solid rgba(186,117,23,0.3)",
                        borderRadius: 12,
                        padding: "1.5rem",
                        textAlign: "center",
                    }}
                >
                    <div style={{ fontSize: 12, fontWeight: 600, color: "#854F0B", letterSpacing: "0.06em", marginBottom: 8 }}>
                        REWARD EARNED
                    </div>
                    <div style={{ fontSize: 48, fontWeight: 600, color: "#BA7517", lineHeight: 1.1 }}>
                        {result}
                    </div>
                    <div style={{ fontSize: 13, color: "#854F0B", marginTop: 6 }}>
                        points · User {userId} · {parseFloat(weight).toFixed(1)} kg classified
                    </div>
                    <div style={{ fontSize: 12, color: "#854F0B", marginTop: 10, opacity: 0.75 }}>
                        Thank you for contributing to a cleaner environment ♻
                    </div>
                </div>
            )}
        </div>
    );
}
