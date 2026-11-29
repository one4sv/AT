import { useEffect, useId, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useTranslation } from "react-i18next";
import SeekBar from "../../pages/Settings/components/SeekBar";
import { readAudioWaveform, type AudioWaveform } from "./utils/audioWaveform";
import type { VoiceMetadata } from "./utils/voiceMetadata";
import { useSettings } from "../hooks/SettingsHook";
import "../../pages/Settings/scss/seekbar.scss";
import "./scss/AudioPlayer.scss";

const rates = [1, 1.5, 2];
const formatTime = (value: number) => {
    const seconds = Math.floor(Number.isFinite(value) ? Math.max(0, value) : 0);
    return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
};

export default function AudioPlayer({ src, name, preload = "none", disabled = false, voice, unlistened, onListened, recipientListened, messageId }: {
    src: string; name: string; preload?: "metadata" | "none"; disabled?: boolean;
    voice?: VoiceMetadata; unlistened?: boolean; onListened?: () => Promise<boolean>;
    recipientListened?: boolean; messageId?: number;
}) {
    const { t } = useTranslation("common");
    const id = useId();
    const { voiceSpeed, setVoiceSpeed, voicePauseOffscreen, voiceAutoNext } = useSettings();
    const autoNext = useRef(voiceAutoNext);
    autoNext.current = voiceAutoNext;
    const playerRef = useRef<HTMLDivElement>(null);
    const receiptPending = useRef(false);
    const nextReceiptAttempt = useRef(0);
    const audioRef = useRef<HTMLAudioElement>(null);
    const analysis = useRef<AbortController | null>(null);
    const attempted = useRef(false);
    const [decodedWaveform, setWaveform] = useState<AudioWaveform>();
    const waveform = voice?.waveform.length ? { bars: voice.waveform, duration: voice.duration_ms / 1000 } : decodedWaveform;
    const latestListened = useRef(onListened);
    latestListened.current = onListened;
    const listenedSent = useRef(false);
    const [state, setState] = useState({ paused: true, duration: 0, time: 0, rate: 1 });
    const [failed, setFailed] = useState(false);
    const [waiting, setWaiting] = useState(false);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        const sync = () => {
            setState({ paused: audio.paused, duration: Number.isFinite(audio.duration) ? audio.duration : 0,
                time: audio.currentTime || 0, rate: audio.playbackRate });
        };
        const checkListened = () => {
            if (listenedSent.current || receiptPending.current || Date.now() < nextReceiptAttempt.current || !latestListened.current) return;
            let played = 0;
            for (let i = 0; i < audio.played.length; i++) played += audio.played.end(i) - audio.played.start(i);
            const threshold = Math.min(1, Number.isFinite(audio.duration) ? audio.duration / 2 : 1);
            if (threshold > 0 && played >= threshold) {
                receiptPending.current = true;
                void latestListened.current().then(success => { listenedSent.current = success; }).catch(() => {}).finally(() => {
                    receiptPending.current = false; nextReceiptAttempt.current = Date.now() + 5000;
                });
            }
        };
        audio.addEventListener("timeupdate", checkListened);
        audio.addEventListener("ended", checkListened);
        const next = () => {
            if (!autoNext.current || document.hidden || !playerRef.current || !voice || !messageId) return;
            const root = playerRef.current.closest(".chat");
            if (!root) return;
            const players = Array.from(root.querySelectorAll<HTMLDivElement>('.atAudioPlayer[data-voice-unlistened="true"]'));
            const candidate = players.find(item => item !== playerRef.current &&
                !!(playerRef.current!.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_FOLLOWING));
            if (!candidate || candidate.closest(".messageWrapper.choosing")) return;
            const button = candidate.querySelector<HTMLButtonElement>(".atAudioPlay");
            if (button && !button.disabled) {
                const rect = candidate.getBoundingClientRect();
                const bounds = root.getBoundingClientRect();
                if (rect.bottom <= bounds.top || rect.top >= bounds.bottom) candidate.scrollIntoView({block:"nearest"});
                button.click();
            }
        };
        audio.addEventListener("ended", next);
        const error = () => { setFailed(true); setWaiting(false); sync(); };
        const buffer = () => setWaiting(!audio.paused);
        const ready = () => { setWaiting(false); sync(); };
        const events = ["play", "pause", "timeupdate", "loadedmetadata", "durationchange", "ratechange", "ended", "emptied"];
        events.forEach(event => audio.addEventListener(event, sync));
        audio.addEventListener("error", error);
        audio.addEventListener("waiting", buffer);
        audio.addEventListener("playing", ready);
        audio.addEventListener("pause", ready);
        audio.addEventListener("canplay", ready);
        audio.addEventListener("ended", ready);
        sync();
        return () => {
            analysis.current?.abort();
            analysis.current = null;
            attempted.current = false;
            audio.pause();
            audio.removeEventListener("timeupdate", checkListened);
            audio.removeEventListener("ended", checkListened);
            audio.removeEventListener("ended", next);
            events.forEach(event => audio.removeEventListener(event, sync));
            audio.removeEventListener("error", error);
            audio.removeEventListener("waiting", buffer);
            audio.removeEventListener("playing", ready);
            audio.removeEventListener("pause", ready);
            audio.removeEventListener("canplay", ready);
            audio.removeEventListener("ended", ready);
        };
    }, [src]);

    useEffect(() => {
        const audio = audioRef.current;
        if (voice && audio && rates.includes(voiceSpeed)) audio.playbackRate = voiceSpeed;
    }, [voiceSpeed, src, !!voice]);
    useEffect(() => {
        if (!voice || !messageId || !voicePauseOffscreen || !playerRef.current || typeof IntersectionObserver === "undefined") return;
        const observer = new IntersectionObserver(entries => {
            if (entries.some(entry => !entry.isIntersecting)) audioRef.current?.pause();
        });
        observer.observe(playerRef.current);
        return () => observer.disconnect();
    }, [voicePauseOffscreen, messageId, !!voice]);

    const analyze = (audio: HTMLAudioElement) => {
        if (voice?.waveform.length || attempted.current || disabled || audioRef.current !== audio || !audio.isConnected || audio.paused) return;
        // Unknown-length ordinary audio is not analyzed. Recorder WebM often
        // reports Infinity until decoded; only our bounded recordings use this fallback.
        if (Number.isFinite(audio.duration) ? audio.duration > 600 : !/^voice-\d+\.(m4a|webm|ogg)$/i.test(name)) return;
        attempted.current = true;
        const controller = new AbortController();
        analysis.current = controller;
        void readAudioWaveform(src, controller.signal).then(result => {
            if (!controller.signal.aborted && result) setWaveform(result);
        }).catch(() => { /* Audio playback remains independent of waveform decoding. */ });
    };
    const toggle = () => {
        const audio = audioRef.current;
        if (!audio || disabled) return;
        if (!audio.paused && !failed) { audio.pause(); return; }
        if (failed) {
            setFailed(false);
            audio.load();
        }
        // Keep play in the trusted click, not behind fetch/decode.
        void audio.play().then(() => analyze(audio)).catch(error => {
            if (audioRef.current !== audio || !audio.isConnected || error?.name === "AbortError") return;
            setFailed(true); setWaiting(false);
        });
    };
    const duration = state.duration || waveform?.duration || (voice ? voice.duration_ms / 1000 : 0);
    const seek = (value: number) => {
        const audio = audioRef.current;
        if (!audio || disabled || !duration) return;
        try { audio.currentTime = Math.max(0, Math.min(duration, value)); } catch { /* Not yet seekable. */ }
    };
    const rate = () => {
        const audio = audioRef.current;
        if (audio && !disabled) {
            audio.playbackRate = rates[(rates.indexOf(audio.playbackRate) + 1) % rates.length];
            if (voice) setVoiceSpeed(audio.playbackRate);
        }
    };
    const progress = duration ? Math.max(0, Math.min(1, state.time / duration)) : 0;

    return <div ref={playerRef} className="atAudioPlayer" data-voice-unlistened={voice && unlistened ? "true" : undefined} onClick={event => { if (!disabled) event.stopPropagation(); }}
        onDoubleClick={event => event.stopPropagation()}>
        <audio ref={audioRef} src={src} preload={preload}/>
        <button type="button" className="atAudioPlay" disabled={disabled} aria-label={t(failed ? "chatUi.audioRetry" : state.paused ? "video.play" : "video.pause")}
            onClick={toggle} aria-busy={waiting}>
            {failed ? <RotateCcw size={20}/> : state.paused ? <Play size={21} fill="currentColor"/> : <Pause size={21} fill="currentColor"/>}
        </button>
        <div className="atAudioContent">
            <div className={`atAudioTrack${waveform?.bars.length ? " hasWaveform" : ""}`}
                role="slider" tabIndex={disabled || !duration ? -1 : 0} aria-label={t("video.seek")}
                aria-valuemin={0} aria-valuemax={duration} aria-valuenow={Math.min(duration, state.time)}
                aria-disabled={disabled || !duration}
                onKeyDown={event => {
                    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                    event.preventDefault(); event.stopPropagation();
                    seek(state.time + (event.key === "ArrowLeft" ? -5 : 5));
                }}>
                <SeekBar id={id} min={0} max={duration || 1} value={Math.min(duration, state.time)} step={.1}
                    disabled={disabled || !duration} onChange={seek}/>
                {!!waveform?.bars.length && <div className="atAudioWaveform" aria-hidden="true">
                    {waveform.bars.map((bar, index) => <span key={index} className={(index + .5) / waveform.bars.length <= progress ? "played" : ""}
                        style={{ height: `${Math.max(10, bar * 100)}%` }}/>)}
                </div>}
            </div>
            <div className="atAudioInfo">
                <span>{voice && <span className="atVoiceLabel">{t("chatUi.voiceMessage")} · </span>}{formatTime(state.time)} / {duration ? formatTime(duration) : "–:––"}{unlistened && <span className="atVoiceUnread" aria-label={t("chatUi.voiceUnlistened")} title={t("chatUi.voiceUnlistened")}/>}</span>
                {recipientListened !== undefined && <span title={t(recipientListened ? "chatUi.voiceRecipientListened" : "chatUi.voiceUnlistened")} aria-label={t(recipientListened ? "chatUi.voiceRecipientListened" : "chatUi.voiceUnlistened")}>{recipientListened ? "✓" : "○"}</span>}
                {failed && <span role="alert" className="atAudioError">{t("chatUi.audioLoadFailed")}</span>}
                <button type="button" disabled={disabled} aria-label={t("video.speed")} onClick={rate}>{state.rate}×</button>
            </div>
        </div>
    </div>;
}
