import { useEffect, useState } from "react";
import { X } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";
import type { Media } from "../context/ChatContext";
import GetIconByType from "../../pages/Chat/utils/getIconByType";
import "../../scss/MediaDraft.scss";
import useImagePreview from "../hooks/utils/useImagePreview";
import AudioPlayer from "./AudioPlayer";
import { voiceMetadata } from "./utils/voiceMetadata";

interface MediaDraftProps {
    files: File[];
    media?: Media[];
    onRemove: (index: number) => void;
    disabled?: boolean;
}

export default function MediaDraft({ files, media = [], onRemove, disabled }: MediaDraftProps) {
    const { t } = useTranslation("acc");
    const [ previews, setPreviews ] = useState<{ file: File; url: string }[]>([]);
    useEffect(() => {
        const next = files.map(file => ({ file, url: URL.createObjectURL(file) }));
        setPreviews(next);
        return () => next.forEach(item => URL.revokeObjectURL(item.url));
    }, [files]);
    const items = [...media, ...previews.map(({ file, url }) => ({ name: file.name, type: file.type, url, message_id: "", ...voiceMetadata(file) }))];
    const openImage = useImagePreview(items);
    if (!items.length) return null;

    return (
        <div className={`mediaDraft${items.length === 1 && items[0].kind === "voice" ? " voiceDraft" : ""}`}>
            {items.map((file, index) => <div className="mediaDraftItem" key={file.url}>
                {file.type?.startsWith("image/") || /\.(png|jpe?g|gif|webp|avif)(?:[?#]|$)/i.test(file.url)
                    ? <img src={file.url} alt={file.name} onClick={event => openImage(file, event)} />
                    : file.type?.startsWith("video/") || /\.(mp4|webm|mov)(?:[?#]|$)/i.test(file.url)
                        ? <video
                            src={file.url}
                            controls
                            playsInline
                            preload="metadata"
                        />
                        : file.type?.startsWith("audio/") ? <AudioPlayer key={file.url} src={file.url} name={file.name} preload="metadata" voice={file.kind === "voice" && file.duration_ms ? {kind:"voice", duration_ms:file.duration_ms, waveform:file.waveform ?? []} : undefined}/>
                        : <span>
                            {GetIconByType(file.name, file.type || "")}{file.name}
                        </span>}
                <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onRemove(index)}
                    aria-label={t("post.removeFile", { name: file.name })}
                >
                    <X />
                </button>
            </div>)}
        </div>
    );
}
