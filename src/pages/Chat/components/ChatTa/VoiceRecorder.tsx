import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Lock, Mic, Pause, Play, Square, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNote } from "../../../../components/hooks/NoteHook";
import { useSideMenu } from "../../../../components/hooks/SideMenuHook";
import { voiceHoldDelay, voiceGestureAction, voiceCancelDistance, voiceDragPosition, voiceHaptic } from "../../utils/voiceGesture";
import { pauseVideos } from "../../../../components/ts/utils/videoPlayback";
import { rememberVoice, normalizeVoiceSamples, voiceMeter } from "../../../../components/ts/utils/voiceMetadata";
import "../../scss/voiceRecorder.scss";

type Phase = "idle" | "requesting" | "recording" | "paused" | "stopping";
const maxDuration = 600_000;
const formats = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"];
const stopTracks = (stream: MediaStream | null) => stream?.getTracks().forEach(track => track.stop());

export default function VoiceRecorder({ onFile }: { onFile: (file: File, send: boolean) => void }) {
    const { t } = useTranslation("common");
    const { showNotification } = useNote();
    const { dontHandle, dontHandleOther, setDontHandle, setDontHandleOther } = useSideMenu();
    const [phase, setPhase] = useState<Phase>("idle");
    const [elapsed, setElapsed] = useState(0);
    const [liveWave, setLiveWave] = useState<{ id: number; level: number }[]>([]);
    const meter = useRef<ReturnType<typeof voiceMeter> | null>(null);
    const samples = useRef<number[]>([]);
    const [held, setHeld] = useState(false);
    const [locked, setLocked] = useState(false);
    const [drag, setDrag] = useState({ x: 0, y: 0, progress: 0 });
    const dragFrame = useRef<number | null>(null);
    const dragTarget = useRef({ x: 0, y: 0, progress: 0 });
    const updateDrag = (x: number, y: number, progress = 0) => {
        dragTarget.current = { x, y, progress };
        if (dragFrame.current === null) dragFrame.current = requestAnimationFrame(() => {
            dragFrame.current = null;
            setDrag(dragTarget.current);
        });
    };
    const resetDrag = () => {
        if (dragFrame.current !== null) cancelAnimationFrame(dragFrame.current);
        dragFrame.current = null;
        dragTarget.current = { x: 0, y: 0, progress: 0 };
        setDrag(dragTarget.current);
    };
    const gesture = useRef<{ id: number; x: number; y: number; cancelDistance: number; maxTravel: number; cancelArmed: boolean; started: boolean; locked: boolean; cancelled: boolean; timer: ReturnType<typeof setTimeout> } | null>(null);
    const ownsGesture = useRef(false);
    const suppressClick = useRef(false);
    const sendOnStop = useRef(false);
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
        meter.current?.close();
        meter.current = null;
        samples.current = [];
        stopTracks(stream.current);
        stream.current = null;
        chunks.current = [];
    };
    const endGesture = () => {
        resetDrag();
        if (gesture.current) clearTimeout(gesture.current.timer);
        gesture.current = null;
        if (ownsGesture.current) {
            ownsGesture.current = false;
            setDontHandle(false);
            setDontHandleOther(false);
        }
    };
    const cancel = () => {
        sendOnStop.current = false;
        if (gesture.current) { gesture.current.cancelled = true; clearTimeout(gesture.current.timer); }
        release(); change("idle"); setElapsed(0); setHeld(false); setLocked(false); resetDrag();
    };
    const finish = (send = false) => {
        const current = recorder.current;
        if (!current || current.state === "inactive") return;
        sendOnStop.current = send;
        accumulated.current = duration();
        change("stopping");
        try { current.stop(); } catch { cancel(); latest.current.showNotification("error", latest.current.t("chatUi.voiceFailed")); }
    };

    const begin = async () => {
        if (phaseRef.current !== "idle") return;
        if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
            showNotification("error", t("chatUi.voiceUnsupported"));
            return;
        }
        const token = ++generation.current;
        sendOnStop.current = false;
        change("requesting");
        try {
            const input = await navigator.mediaDevices.getUserMedia({ audio: true });
            if (generation.current !== token || document.hidden) { stopTracks(input); if (generation.current === token) cancel(); return; }
            stream.current = input;
            samples.current = []; setLiveWave([]);
            try { meter.current = voiceMeter(input); } catch { /* audio recording still works without Web Audio */ }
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
                const waveform = normalizeVoiceSamples(samples.current);
                const send = sendOnStop.current && !document.hidden;
                sendOnStop.current = false;
                if (gesture.current) gesture.current.cancelled = true;
                release();
                change("idle");
                setElapsed(0); setHeld(false); setLocked(false);
                if (ms < 300 || !blob.size || !type.startsWith("audio/")) {
                    latest.current.showNotification("error", latest.current.t("chatUi.voiceEmpty"));
                    return;
                }
                const extension = type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : "webm";
                const file = rememberVoice(new File([blob], "voice-" + Date.now() + "." + extension, { type }), {
                    kind: "voice", duration_ms: Math.min(maxDuration, Math.round(ms)), waveform
                });
                latest.current.onFile(file, send);
            };
            input.getAudioTracks().forEach(track => track.addEventListener("ended", () => {
                if (generation.current === token) finish();
            }, { once: true }));
            current.start(250);
            started.current = performance.now();
            setElapsed(0);
            change("recording");
            voiceHaptic(18);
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

    const pointerDown = (event: PointerEvent<HTMLButtonElement>) => {
        if (event.pointerType === "mouse") { suppressClick.current = false; return; }
        if (!event.isPrimary || event.button !== 0) return;
        // Once locked, a normal tap on stop must still work.
        if (phaseRef.current !== "idle") { suppressClick.current = false; return; }
        suppressClick.current = true;
        if (gesture.current || dontHandle || dontHandleOther) return;
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
        ownsGesture.current = true;
        setDontHandle(true); setDontHandleOther(true);
        const id = event.pointerId;
        const row = event.currentTarget.closest(".chatTAStr")?.getBoundingClientRect();
        const button = event.currentTarget.getBoundingClientRect();
        const width = row?.width || window.innerWidth;
        const maxTravel = Math.max(0, row ? button.left - row.left : width - button.width);
        gesture.current = {
            id, x: event.clientX, y: event.clientY, cancelDistance: Math.min(voiceCancelDistance(width), maxTravel), maxTravel, cancelArmed: false, started: false, locked: false, cancelled: false,
            timer: setTimeout(() => {
                const current = gesture.current;
                if (!current || current.id !== id || current.cancelled || document.hidden) return;
                current.started = true;
                setHeld(true);
                void begin();
            }, voiceHoldDelay)
        };
    };
    const pointerMove = (event: PointerEvent<HTMLButtonElement>) => {
        const current = gesture.current;
        if (!current || current.id !== event.pointerId || current.cancelled || current.locked) return;
        const dx = event.clientX - current.x, dy = event.clientY - current.y;
        if (current.started) {
            const position = voiceDragPosition(dx, dy, current.maxTravel);
            updateDrag(position.x, position.y, Math.min(1, -position.x / Math.max(1, current.cancelDistance)));
        }
        const action = voiceGestureAction(dx, dy, current.started, current.cancelDistance);
        if (!current.started && action === "cancel") { cancel(); return; }
        if (phaseRef.current === "recording") {
            if (action === "cancel" && !current.cancelArmed) {
                current.cancelArmed = true;
                voiceHaptic(28);
            } else if (current.cancelArmed && dx > -current.cancelDistance + 12) {
                current.cancelArmed = false;
            }
            if (action === "lock") {
                current.locked = true; setHeld(false); setLocked(true);
                voiceHaptic(24);
            }
        }
    };
    const pointerUp = (event: PointerEvent<HTMLButtonElement>) => {
        const current = gesture.current;
        if (!current || current.id !== event.pointerId) return;
        event.stopPropagation();
        // Re-evaluate the final position, including a fast swipe with no move event.
        pointerMove(event);
        const cancelOnRelease = current.started && !current.locked && voiceGestureAction(event.clientX - current.x, event.clientY - current.y, true, current.cancelDistance) === "cancel";
        endGesture();
        setHeld(false);
        if (current.cancelled) return;
        if (cancelOnRelease) { cancel(); return; }
        if (!current.started) { showNotification("info", t("chatUi.voiceHoldHint")); return; }
        if (phaseRef.current === "requesting") { cancel(); return; }
        if (!current.locked && phaseRef.current === "recording") finish(true);
    };
    const pointerCancel = (event: PointerEvent<HTMLButtonElement>) => {
        if (gesture.current?.id !== event.pointerId) return;
        endGesture();
        cancel();
    };

    useEffect(() => {
        const hidden = () => {
            if (!document.hidden) return;
            endGesture(); setHeld(false);
            sendOnStop.current = false;
            if (phaseRef.current === "requesting") cancel();
            else finish();
        };
        const escape = (event: KeyboardEvent) => {
            if (event.key === "Escape" && (phaseRef.current !== "idle" || gesture.current)) { endGesture(); cancel(); }
        };
        const pageHide = () => { endGesture(); cancel(); };
        document.addEventListener("visibilitychange", hidden);
        document.addEventListener("keydown", escape);
        window.addEventListener("pagehide", pageHide);
        return () => {
            document.removeEventListener("visibilitychange", hidden);
            document.removeEventListener("keydown", escape);
            window.removeEventListener("pagehide", pageHide);
            if (dragFrame.current !== null) cancelAnimationFrame(dragFrame.current);
            dragFrame.current = null;
            endGesture(); release();
        };
    }, []);
    useEffect(() => {
        if (phase !== "recording") return;
        const timer = setInterval(() => {
            const ms = duration();
            setElapsed(ms);
            const level = meter.current?.read();
            if (level != null) {
                samples.current.push(level);
                const id = samples.current.length;
                setLiveWave(previous => [...previous.slice(-23), { id, level }]);
            }
            if (ms >= maxDuration) finish();
        }, 100);
        return () => clearInterval(timer);
    }, [phase]);

    const seconds = Math.floor(elapsed / 1000);
    const time = Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
    return <div className={`voiceRecorder${phase !== "idle" ? " active" : ""}${held ? " held" : ""}${held && phase === "recording" ? " tracking" : ""}${locked ? " locked" : ""}`}>
        {phase !== "idle" && <div className="voiceRecorderPanel">
            <button type="button" className="voiceCancel" aria-label={t("chatUi.voiceCancel")} onClick={cancel}><X/></button>
            <div className={`voiceRecordingBar${drag.progress > .12 ? " cancelling" : ""}`}>
                <span role="status" className={phase === "requesting" ? "voicePermission" : ""}>{phase === "requesting" ? t("chatUi.voicePermission") : time}</span>
                {phase !== "requesting" && <div className="voiceLiveWave" aria-hidden="true">
                    {liveWave.map((sample, index) => <span key={sample.id} style={{
                        right: `${(liveWave.length - 1 - index) * 100 / 24}%`,
                        height: `${Math.max(8, Math.min(100, sample.level * 400))}%`
                    }}/>)}
                </div>}
                <div className="voiceCancelHint" aria-hidden="true" style={{opacity: Math.max(0, (drag.progress - .12) / .88)}}>
                    <span style={{maxWidth: `max(0px, calc(${-drag.x}px - 5.5dvh - 12px))`}}>{t("chatUi.voiceSlideCancel")}</span>
                </div>
                {!held && (phase === "recording" || phase === "paused") && <button type="button" aria-label={t(phase === "paused" ? "chatUi.voiceResume" : "chatUi.voicePause")} onClick={togglePause}>
                    {phase === "paused" ? <Play fill="currentColor"/> : <Pause fill="currentColor"/>}
                </button>}
            </div>
        </div>}
        {held && !locked && phase === "recording" && <div className="voiceLock" aria-label={t("chatUi.voiceSlideLock")}><Lock size={22}/></div>}
        {phase === "recording" && <div className={`voiceDragOrb${held && !locked ? " following" : ""}`} style={{transform:`translate3d(${drag.x}px, ${drag.y}px, 0)`}} aria-hidden="true">
            <span className="voiceOrbRed" style={{opacity:drag.progress}}/><Mic size={24}/>
        </div>}
        <button type="button" className="chatWriteTAButt" aria-label={t(phase === "idle" ? "chatUi.recordVoice" : "chatUi.voiceStop")}
            aria-disabled={phase === "requesting" || phase === "stopping"}
            onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp}
            onPointerCancel={pointerCancel} onLostPointerCapture={pointerCancel}
            onKeyDown={() => { suppressClick.current = false; }}
            onContextMenu={event => { event.preventDefault(); event.stopPropagation(); }}
            onClick={() => {
                if (suppressClick.current) { suppressClick.current = false; return; }
                if (phaseRef.current === "idle") void begin();
                else if (phaseRef.current === "recording" || phaseRef.current === "paused") finish();
            }}>
            {phase === "idle" || held ? <Mic size={24}/> : <Square size={20} fill="currentColor"/>}
        </button>
    </div>;
}
