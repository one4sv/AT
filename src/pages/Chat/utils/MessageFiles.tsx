import { useRef, useState, type MouseEvent } from "react";
import { useSurfaceDoubleTap } from "../../../components/hooks/utils/useSurfaceDoubleTap";
import VideoControls, { useDesktopVideoControls } from "../../../components/ts/VideoControls";
import AudioPlayer from "../../../components/ts/AudioPlayer";
import { api } from "../../../components/ts/api";
import { firstFramePoster, videoPreviewSource } from "../../../components/ts/utils/videoPlayback";
import type { Media, message } from "../../../components/context/ChatContext";
import { useTranslation } from "react-i18next";
import { useBlackout } from "../../../components/hooks/BlackoutHook";
import { useChat } from "../../../components/hooks/ChatHook";
import { useContextMenu } from "../../../components/hooks/ContextMenuHook";
import { useUser } from "../../../components/hooks/UserHook";
import GetIconByType from "./getIconByType";
import TrafficImage from "../../../components/ts/TrafficImage";
import { useSettings } from "../../../components/hooks/SettingsHook";
import "../../../scss/Loading.scss";

function MessageVideoPreview({ src, preload, onSurfaceClick }: { src: string; preload: "metadata" | "none"; onSurfaceClick: (event: MouseEvent<HTMLVideoElement>) => void }) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const desktop = useDesktopVideoControls();
    const [resolved, setResolved] = useState(false);
    const [ratio, setRatio] = useState(4 / 3);
    const [poster, setPoster] = useState<string | undefined>();
    const showFirstFrame = (video: HTMLVideoElement) => {
        setResolved(true);
        if (!poster && video.paused && video.currentTime < .1) {
            const frame = firstFramePoster(video);
            if (frame) setPoster(frame);
        }
    };

    return <>
        {preload === "metadata" && !resolved && <span className="skeletonBlock messageFileSkeleton" aria-hidden="true"/>}
        <video ref={videoRef} src={videoPreviewSource(src, preload)} className={`messageFilePreview${preload === "metadata" && !resolved ? " messageMediaPending" : ""}`}
            preload={preload} controls={!desktop} playsInline poster={poster}
            style={{ aspectRatio: ratio }}
            data-media-double-tap={desktop ? "true" : undefined}
            onClick={event => {
                if (desktop) onSurfaceClick(event);
                else event.stopPropagation();
            }}
            onDoubleClick={event => event.stopPropagation()}
            onLoadedMetadata={event => {
                const video = event.currentTarget;
                // Keep controls usable even if Safari defers frame decoding.
                setResolved(true);
                if (video.videoWidth && video.videoHeight) {
                    const nextRatio = video.videoWidth / video.videoHeight;
                    setRatio(nextRatio);
                    video.parentElement?.style.setProperty("--message-video-ratio", String(nextRatio));
                }
            }}
            onLoadedData={event => showFirstFrame(event.currentTarget)}
            onSeeked={event => showFirstFrame(event.currentTarget)}
            onPlay={() => setResolved(true)} onError={() => setResolved(true)}/>
        {desktop && <VideoControls videoRef={videoRef}/>}
    </>;
}

export default function MessageFiles({files, m, onDoubleTap} : {files:Media[], m:message, onDoubleTap: (x: number, y: number) => void}) {
    const { t } = useTranslation("common");
    const { autoLoadImages, messdb, voicePreload } = useSettings();
    const { chatWith, activeHeader, setMessages } = useChat()
    const { setBlackout } = useBlackout()
    const { user } = useUser()
    const { openMenu, menu } = useContextMenu()
    const doubleTap = useSurfaceDoubleTap(`${chatWith?.id}:${m.id}:${messdb}:${activeHeader}:${menu.visible}:${files.map(file => file.url).join("|")}`);
    
    const listenedPending = useRef(false);
    const markListened = async (): Promise<boolean> => {
        if (m.voice_listened) return true;
        if (listenedPending.current || m.id <= 0 || m.sender_id === user.id) return false;
        listenedPending.current = true;
        try {
            const response = await api.post("chat/voice-listened", {messageId: m.id});
            if (response.data.success) setMessages(previous => previous.map(item => item.id === m.id ? {...item, voice_listened: true} : item));
            return Boolean(response.data.success);
        } catch { return false; } finally { listenedPending.current = false; }
    };
    const imageFiles = files.filter(file => /^(image|video)\//i.test(file.type || ""));

    const openImage = (file: Media) => {
        const sender = {
            name: m.sender_name,
            nick: m.sender_nick,
            url: (chatWith && chatWith.is_group
                ? m.sender_avatar_url
                : chatWith?.id === m.sender_id
                    ? chatWith.avatar_url
                    : user.avatar_url) ?? "",
            id: m.sender_id
        };

        const options = {
            nick: chatWith
                ? chatWith.is_group
                    ? `g/${chatWith.id}`
                    : chatWith.nick
                : undefined,
            id: String(m.id),
            name: file.name,
            url: file.url
        };

        setBlackout({
            seted: true,
            module: "ImgPrev",
            img: file.url,
            images: imageFiles.map(image => ({
                url: image.url,
                name: image.name,
                type: image.type,
                options: {
                    ...options,
                    name: image.name,
                    url: image.url
                },
                sender
            })),
            imageIndex: imageFiles.findIndex(image => image.url === file.url),
            options,
            sender
        });
    };

    const mediaClick = (event: MouseEvent<HTMLElement>, file: Media) => {
        if (activeHeader === "choosing") { doubleTap.cancel(); return; }
        event.stopPropagation();
        if (menu.visible) { doubleTap.cancel(); return; }
        if (m.isPending || m.id <= 0) { openImage(file); return; }
        const x = event.clientX, y = event.clientY;
        doubleTap.tap(event, () => openImage(file), () => onDoubleTap(x, y), target =>
            target === event.currentTarget || target.matches("img.messageFilePreview, video.messageFilePreview:not([controls])")
        );
    };

    return (
        <div className={`messageFiles ${files.length === 1 ? "single" : ""}${files.every(file => !/^(image|video|audio)\//i.test(file.type || "")) ? " documentsOnly" : ""}`}>
            {files.map((file, j) => {
                const isImage = /^(image)\//i.test(file.type || "");
                const isVideo = /^(video)\//i.test(file.type || "");
                const isAudio = /^audio\//i.test(file.type || "");
                return (
                    <div key={`${j}:${file.url}`} className={`messageFile${isVideo ? " videoFile" : isAudio ? " audioFile" : !isImage ? " documentFile" : ""}`} data-context-menu="true"
                        data-media-double-tap={isImage || isVideo ? "true" : undefined}
                        onDoubleClick={event => { if (isImage || isVideo || isAudio) event.stopPropagation(); }}
                        onContextMenu={event => {
                            doubleTap.cancel();
                            event.preventDefault();
                            event.stopPropagation();
                            openMenu(event.clientX, event.clientY, "media", {
                                id: String(m.id),
                                nick: chatWith ? chatWith.is_group ? `g/${chatWith.id}` : chatWith.nick : undefined,
                                url: file.url,
                                name: file.name,
                                type: file.type
                            });
                        }}
                    >
                        {isImage ? (
                            <TrafficImage src={file.url} alt={file.name} mimeType={file.type} className="messageFilePreview" skeleton contextMenu onClick={event => mediaClick(event, file)}
                            onContextMenu={(e) => {
                                e.preventDefault()
                                e.stopPropagation()
                                const isReacted = (() => {
                                    const reaction = m.reactions.find(r => r.user_id === user.id);
                                    return reaction ? reaction.reaction : "none";
                                })();
                                openMenu(e.clientX, e.clientY, "mess", { id:String(m.id), name:file.name, url:file.url, type:file.type }, undefined, undefined,
                                    { isReacted, isMy:m.sender_id === user.id, text:m.content, previewText: m.content ?? (m.files && m.files?.length > 0 ? t("chatUi.mediaCount", { count: m.files?.length }) : t("chatUi.forwardedMessage")),
                                    sender:m.sender_name }
                                )
                            }}/>
                        ) : isVideo ? (
                            <MessageVideoPreview key={file.url} src={file.url}
                                preload={autoLoadImages ? "metadata" : "none"} onSurfaceClick={event => mediaClick(event, file)}/>
                        ) : isAudio ? (
                            <AudioPlayer key={file.url} src={file.url} name={file.name} preload={autoLoadImages && (file.kind !== "voice" || voicePreload) ? "metadata" : "none"} disabled={activeHeader === "choosing"}
                                voice={file.kind === "voice" && file.duration_ms ? {kind:"voice", duration_ms:file.duration_ms, waveform:file.waveform ?? []} : undefined}
                                unlistened={file.kind === "voice" && m.sender_id !== user.id && !m.voice_listened && !m.isPending}
                                onListened={file.kind === "voice" && m.sender_id !== user.id && !m.voice_listened && !m.isPending ? markListened : undefined}
                                recipientListened={file.kind === "voice" && m.sender_id === user.id && !m.isPending ? !!m.voice_listened_by_recipient : undefined}
                                messageId={m.id}/>
                        ) : (
                            <a href={file.url} download={file.name} className="messageFileOther">
                                {GetIconByType(file.name, file.type)}
                                <span className="messageFileName">{file.name}</span>
                            </a>
                        )}
                    </div>
                );
            })}
        </div>
    )
    
}