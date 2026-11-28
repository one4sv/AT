import { useEffect, useRef, useState } from "react";
import { Mic, Pause, Play, Square, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNote } from "../../../../components/hooks/NoteHook";
import { pauseVideos } from "../../../../components/ts/utils/videoPlayback";
import "../../scss/voiceRecorder.scss";

type Phase = "idle" | "requesting" | "recording" | "paused" | "stopping";
const maxDuration = 600_000;
const formats = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"];
const stopTracks = (stream: MediaStream | null) => stream?.getTracks().forEach(track => track.stop());

export default function VoiceRecorder({ onFile }: { onFile: (file: File) => void }) {
    const { t } = useTranslation("common");
    const { showNotification } = useNote();
    const [phase, setPhase] = useState<Phase>("idle");
    const [elapsed, setElapsed] = useState(0);
    const phaseRef = useRef<Phase>("idle");
    const stream = useRef<MediaStream | null>(null);
    const recorder = useRef<MediaRecorder | null>(null);
    const chunks = useRef<Blob[]>([]);
    const generation = useRef(0);
    const accumulated = useRef(0);
    const started = useRef(0);
    const latest = useRef({ onFile, showNotification, t });
    latest.current = { onFile, showNotification, t };

    const change = (value: Phase) => { phaseRef.current = value; setPhase(value); };
    const duration = () => accumulated.current + (phaseRef.current === "recording" ? performance.now() - started.current : 0);
    const release = () => {
        generation.current++;
        const current = recorder.current;
        recorder.current = null;
        if (current) {
            current.ondataavailable = null;
            current.onstop = null;
            current.onerror = null;
            if (current.state !== "inactive") { try { current.stop(); } catch { /* release tracks even if interrupted */ } }
        }
        stopTracks(stream.current);
        stream.current = null;
        chunks.current = [];
    };
    const cancel = () => { release(); change("idle"); setElapsed(0); };
    const finish = () => {
        const current = recorder.current;
        if (!current || current.state === "inactive") return;
        accumulated.current = duration();
        change("stopping");
        current.stop();
    };

    const begin = async () => {
        if (phaseRef.current !== "idle") return;
        if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
            showNotification("error", t("chatUi.voiceUnsupported"));
            return;
        }
        const token = ++generation.current;
        change("requesting");
        try {
            const input = await navigator.mediaDevices.getUserMedia({ audio: true });
            if (generation.current !== token || document.hidden) { stopTracks(input); if (generation.current === token) cancel(); return; }
            stream.current = input;
            pauseVideos();
            const mimeType = formats.find(type => MediaRecorder.isTypeSupported?.(type));
            const current = new MediaRecorder(input, mimeType ? { mimeType, audioBitsPerSecond: 64000 } : { audioBitsPerSecond: 64000 });
            recorder.current = current;
            chunks.current = [];
            accumulated.current = 0;
            current.ondataavailable = event => { if (generation.current === token && event.data.size) chunks.current.push(event.data); };
            current.onerror = () => {
                if (generation.current !== token) return;
                cancel();
                latest.current.showNotification("error", latest.current.t("chatUi.voiceFailed"));
            };
            current.onstop = () => {
                if (generation.current !== token) return;
                const type = (chunks.current[0]?.type || current.mimeType).split(";")[0];
                const blob = new Blob(chunks.current, { type });
                const ms = duration();
                release();
                change("idle");
                setElapsed(0);
                if (ms < 300 || !blob.size || !type.startsWith("audio/")) {
                    latest.current.showNotification("error", latest.current.t("chatUi.voiceEmpty"));
                    return;
                }
                const extension = type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : "webm";
                latest.current.onFile(new File([blob], "voice-" + Date.now() + "." + extension, { type }));
            };
            input.getAudioTracks().forEach(track => track.addEventListener("ended", () => {
                if (generation.current === token) finish();
            }, { once: true }));
            current.start(250);
            started.current = performance.now();
            setElapsed(0);
            change("recording");
        } catch {
            if (generation.current !== token) return;
            cancel();
            latest.current.showNotification("error", latest.current.t("chatUi.voiceFailed"));
        }
    };

    const togglePause = () => {
        const current = recorder.current;
        if (phaseRef.current === "recording" && current?.state === "recording") {
            accumulated.current = duration();
            current.pause();
            change("paused");
        } else if (phaseRef.current === "paused" && current?.state === "paused") {
            pauseVideos();
            current.resume();
            started.current = performance.now();
            change("recording");
        }
    };

    useEffect(() => {
        const hidden = () => {
            if (!document.hidden) return;
            if (phaseRef.current === "requesting") cancel();
            else finish();
        };
        const escape = (event: KeyboardEvent) => {
            if (event.key === "Escape" && phaseRef.current !== "idle") cancel();
        };
        const pageHide = () => cancel();
        document.addEventListener("visibilitychange", hidden);
        document.addEventListener("keydown", escape);
        window.addEventListener("pagehide", pageHide);
        return () => {
            document.removeEventListener("visibilitychange", hidden);
            document.removeEventListener("keydown", escape);
            window.removeEventListener("pagehide", pageHide);
            release();
        };
    }, []);
    useEffect(() => {
        if (phase !== "recording") return;
        const timer = setInterval(() => {
            const ms = duration();
            setElapsed(ms);
            if (ms >= maxDuration) finish();
        }, 100);
        return () => clearInterval(timer);
    }, [phase]);

    const seconds = Math.floor(elapsed / 1000);
    const time = Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
    return <div className="voiceRecorder">
        {phase !== "idle" && <div className="voiceRecorderPanel">
            <button type="button" aria-label={t("chatUi.voiceCancel")} onClick={cancel}><X/></button>
            <span role="status">{phase === "requesting" ? t("chatUi.voicePermission") : time}</span>
            {(phase === "recording" || phase === "paused") && <button type="button" aria-label={t(phase === "paused" ? "chatUi.voiceResume" : "chatUi.voicePause")} onClick={togglePause}>
                {phase === "paused" ? <Play/> : <Pause/>}
            </button>}
        </div>}
        <button type="button" className="chatWriteTAButt" aria-label={t(phase === "idle" ? "chatUi.recordVoice" : "chatUi.voiceStop")}
            disabled={phase === "requesting" || phase === "stopping"}
            onClick={() => phaseRef.current === "idle" ? void begin() : finish()}>
            {phase === "idle" ? <Mic size={24}/> : <Square size={20}/>}
        </button>
    </div>;
}
