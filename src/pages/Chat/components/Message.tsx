import { useTranslation } from "react-i18next";
import { CheckCircle, ShareFat, PushPin, ClockCountdownIcon } from "@phosphor-icons/react";
import { useChat } from "../../../components/hooks/ChatHook";
import React, { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { message } from "../../../components/context/ChatContext";
import { useUser } from "../../../components/hooks/UserHook";
import { isMobile } from "react-device-detect";
import { useContextMenu } from "../../../components/hooks/ContextMenuHook";
import { useMessages } from "../../../components/hooks/MessagesHook";
import { Check, CheckCheck, UserCircle } from "lucide-react";
import { useNavigate } from "react-router";
import AnswerMess from "../utils/AnswerMess";
import MessageFiles from "../utils/MessageFiles";
import { useSettings } from "../../../components/hooks/SettingsHook";
import { formatAppTime } from "../../../components/ts/utils/dateToStr";
import ReactionIcon from "../../../components/ts/ReactionIcon";
import ReactionPicker from "../../../components/ts/ReactionPicker";
import ReactionBurst, { type ReactionBurstState } from "../../../components/ts/ReactionBurst";
import { useChatMessageScroll } from "../../../components/hooks/utils/useChatMessageScroll";
import MessageLinkContent from "./MessageLinkContent";
import { sharedCompositionAttachment } from "../../../components/ts/utils/sharedComposition";
import { sharedWallpaperAttachment } from "../../../components/ts/utils/backgroundCatalog";
import HabitInvitation from "./HabitInvitation";
import type { SavedMessageSuggestion } from "../../../components/ts/utils/savedMessageSuggestion";
import CreatedEntityCard, { parseCreatedEntityMessage } from "./CreatedEntityCard";
import SharedEntityCard from "./SharedEntityCard";
import { useSurfaceDoubleTap } from "../../../components/hooks/utils/useSurfaceDoubleTap";
import { messageOpenTarget } from "../utils/messageOpenTarget";
type MessageComponentType = {
    message: message;
    messageRefs?: React.MutableRefObject<Map<number, HTMLDivElement | null>>;
    answer?: {
        id: number;
        name: string;
        text: string;
    };
    redir_answer?: {
        id: number;
        name: string;
        text: string;
    };
    scrollToMessage?: (id: number) => void;
    showNames?: (boolean);
    cornerType?: string | null;
    smartSuggestion?: SavedMessageSuggestion;
    onSmartCreate?: () => void;
};
function ReactionAvatar({ src }: { src?: string | null }) {
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    return src && failedSrc !== src
        ? <img src={src} alt="" loading="lazy" decoding="async" onError={() => setFailedSrc(src)}/>
        : <UserCircle size={14} aria-hidden="true"/>;
}

export default function Message({
    message: m,
    answer,
    showNames,
    redir_answer,
    cornerType,
    smartSuggestion,
    onSmartCreate
}: MessageComponentType) {
    const {
        scrollToMessage,
        messageRefs,
        highlightedId
    } = useChatMessageScroll();
    const {
        setReaction,
        chatWith,
        activeHeader,
        setActiveHeader
    } = useChat();
    const {
        chosenMess,
        setChosenMess,
        setAnswer
    } = useMessages();
    const { t } = useTranslation("common");
    const { user } = useUser();
    const {
        openMenu,
        closeMenu,
        menu,
        menuRef
    } = useContextMenu();
    const {
        emote,
        messdb
    } = useSettings();
    const { searchMess } = useChat();
    const [reactionPickerPosition, setReactionPickerPosition] = useState({ top: 0, left: 0 });
    const reactionPopoverRef = useRef<HTMLDivElement>(null);
    const appearRef = useRef<HTMLDivElement>(null);
    const animateIn = useRef(Boolean(m.animateIn));
    const [burst, setBurst] = useState<ReactionBurstState | null>(null);
    const burstId = useRef(0);

    useLayoutEffect(
        () => {
            const element = appearRef.current;
            if (!element || !animateIn.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
            const animation = element.animate(
                [{
                    opacity: 0,
                    transform: "translateY(12px) scale(0.97)"
                }, {
                    opacity: 1,
                    transform: "translateY(0) scale(1)"
                }],
                {
                    duration: 260,
                    easing: "cubic-bezier(0.075, 0.82, 0.165, 1)"
                }
            );
            return () => animation.cancel();
        },
        []
    );
    const navigate = useNavigate();
    const messageGetTime = (date: Date | string) => {
        const d = new Date(date);
        return formatAppTime(d);
    };
    const isMy = m.sender_id === user.id ? true : false;
    const createdReference = isMy && !chatWith?.is_group && chatWith?.nick === user.nick
        ? parseCreatedEntityMessage(m.content || "") : null;
    const isChose = activeHeader === "choosing";
    const linkTap = useSurfaceDoubleTap(`${chatWith?.id}:${m.id}:${activeHeader}:${messdb}:${menu.visible}:${m.content}:${m.redirected_content}:${m.entity_type}:${m.entity_id}`);
    const contextReactionOpen = menu.visible && menu.point === "mess" && menu.options.id === String(m.id) && !isChose;
    const mediaOnly = !m.content?.trim() && !m.entity_type && !!m.files?.length &&
        !m.redirected_id && !m.habit_invite_habit_id && m.files.every(file => /^(image|video)\//i.test(file.type || ""));
    const hasVoice = [...(m.files ?? []), ...(m.redirected_files ?? [])].some(file => file.kind === "voice");
    const voiceOnly = !m.content?.trim() && !m.entity_type && !m.redirected_id && m.files?.length === 1 && m.files[0].kind === "voice";
    const voiceReceipt = hasVoice && !m.isPending && chatWith && (chatWith.is_group || chatWith.nick !== user.nick);
    const listened = isMy ? !!m.voice_listened_by_recipient : !!m.voice_listened;
    const hasVideo = [...(m.files ?? []), ...(m.redirected_files ?? [])].some(file => /^video\//i.test(file.type || ""));
    const documentOnly = !m.content?.trim() && !m.entity_type && !!m.files?.length &&
        !m.redirected_id && !m.habit_invite_habit_id && m.files.every(file => !/^(image|video|audio)\//i.test(file.type || ""));
    const entityOnly = !m.content?.trim() && !!m.entity_type && !!m.entity_id &&
        !m.files?.length && !m.redirected_id && !m.habit_invite_habit_id && !m.plan_invite_plan_id;
    const uniqueReactions = [...new Map((m.reactions || []).map(reaction => [reaction.user_id, reaction])).values()];
    const reactionGroups = Object.entries(uniqueReactions.reduce((acc, reaction) => {
        if (!acc[reaction.reaction]) acc[reaction.reaction] = [];
        acc[reaction.reaction].push(reaction.user_id);
        return acc;
    }, {} as Record<string, string[]>));
    const ownReactions = uniqueReactions.filter(reaction => reaction.user_id === user.id).map(reaction => reaction.reaction);
    useLayoutEffect(() => {
        if (!contextReactionOpen) return;

        const updatePosition = () => {
            const popover = reactionPopoverRef.current;
            const anchorElement = menuRef.current;
            if (!anchorElement || !popover) return;

            const anchor = anchorElement.getBoundingClientRect();
            const width = popover.offsetWidth;
            const height = popover.offsetHeight;
            const left = Math.max(8, Math.min(
                anchor.left + (anchor.width - width) / 2,
                window.innerWidth - width - 8
            ));
            let top = anchor.top - height - 8;

            const preview = document.querySelector<HTMLElement>(".ContextMenuFocusPreview");
            const previewRect = preview?.getBoundingClientRect();
            if (previewRect && top < previewRect.bottom + 8) {
                const abovePreview = previewRect.top - height - 8;
                const belowMenu = anchor.bottom + 8;
                if (abovePreview >= 8) top = abovePreview;
                else if (belowMenu + height <= window.innerHeight - 8) top = belowMenu;
            }

            if (top < 8) top = Math.min(anchor.bottom + 8, window.innerHeight - height - 8);
            setReactionPickerPosition({ top: Math.max(8, top), left });
        };

        updatePosition();
        const frame = window.requestAnimationFrame(updatePosition);
        window.addEventListener("resize", updatePosition);
        document.addEventListener("scroll", updatePosition, true);

        return () => {
            window.cancelAnimationFrame(frame);
            window.removeEventListener("resize", updatePosition);
            document.removeEventListener("scroll", updatePosition, true);
        };
    }, [contextReactionOpen, menuRef]);

    const performDoubleAction = (x: number, y: number, animate: boolean) => {
        if (isChose || menu.visible || m.isPending || m.id <= 0) return;
        if (messdb === "reaction") {
            void setReaction(m.id, emote, {
                ensure: true,
                onOptimistic: animate ? () => setBurst({ id: ++burstId.current, x, y, value: emote }) : undefined
            });
        } else if (messdb === "answer") {
            setAnswer({
                id: m.id.toString(),
                sender: m.sender_name,
                text: m.content,
                previewText: m.content || (m.files && m.files.length > 0 ? `${m.files.length} mediafile` : t("chatUi.forwarded"))
            });
        } else if (messdb === "select") {
            setActiveHeader("choosing");
            setChosenMess(prev => prev.some(item => item.id === m.id) ? prev : [...prev, { id: m.id, text: m.content }]);
        }
    };

    const toggleChosen = () => {
        setChosenMess(prev => prev.some(item => item.id === m.id) ? prev.filter(item => item.id !== m.id) : [...prev, { id: m.id, text: m.content }]);
    };

    const openContext = (x: number, y: number) => {
        linkTap.cancel();
        const reaction = m.reactions.find(r => r.user_id === user.id);
        const isReacted = reaction ? reaction.reaction : "none";
        openMenu(
            x,
            y,
            "mess",
            {
                id: String(m.id)
            },
            undefined,
            undefined,
            {
                isReacted,
                isMy: m.sender_id === user.id,
                text: m.content,
                selectableText: m.content || m.redirected_content || undefined,
                previewText: m.content || (m.files && m.files.length > 0 ? `${m.files.length} mediafile` : t("chatUi.forwarded")),
                sender: m.sender_name,
                files: m.files || undefined,
                is_pinned: m.is_pinned
            }
        );
    };

    return (
        <div
            className={`messageWrapper ${isChose ? "choosing" : ""} ${chosenMess.some(mess => mess.id === m.id) ? "chosen" : ""} ${highlightedId === m.id ? "highlight" : ""}
                ${cornerType ? `corner-${cornerType}` : ""}
                ${menu.point === "mess" && menu.options.id === String(m.id) && "onContextMenu"}
                ${m.isPending ? "pending" : ""}
                ${mediaOnly ? "mediaOnly" : ""} ${documentOnly ? "documentOnly" : ""} ${entityOnly ? "entityOnly" : ""} ${mediaOnly && m.files?.length === 1 ? "singleMedia" : ""}
            `}
            data-history-message-id={m.id}
            ref={el => {
                messageRefs?.current.set(m.id, el);
            }}
            onMouseDown={e => {
                if (e.detail === 2) {
                    const el = e.currentTarget;
                    el.style.userSelect = "none";
                    setTimeout(() => {
                        el.style.userSelect = "text";
                    }, 300);
                }
            }}
            onClickCapture={event => {
                const root = event.currentTarget;
                if (!(event.target instanceof Element)) return;
                const target = messageOpenTarget(root, event.target);
                if (!target) return;
                if (isChose) {
                    event.preventDefault();
                    event.stopPropagation();
                    linkTap.cancel();
                    toggleChosen();
                    return;
                }
                if (menu.visible) {
                    event.preventDefault();
                    event.stopPropagation();
                    linkTap.cancel();
                    return;
                }
                if (event.detail === 0 || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || m.isPending || m.id <= 0) {
                    linkTap.cancel();
                    return;
                }
                // The original click is replayed only after the single-tap window.
                // Its detail=0 lets the existing router/preview handler run exactly once.
                event.preventDefault();
                event.stopPropagation();
                if (window.getSelection()?.toString()) {
                    linkTap.cancel();
                    return;
                }
                const x = event.clientX, y = event.clientY;
                linkTap.tap(event, () => {
                    if (target.isConnected && root.contains(target) && !target.matches(":disabled, [aria-disabled=true]")) target.click();
                }, () => performDoubleAction(x, y, true), candidate => messageOpenTarget(root, candidate) === target, root, target);
            }}
            onClick={() => {
                if (isChose) toggleChosen();
            }}
            data-context-menu="true"
            onContextMenu={e => {
                e.preventDefault();
                openContext(e.clientX, e.clientY);
            }}
            onDoubleClick={event => {
                if (isChose || menu.visible || !(event.target instanceof Element) ||
                    event.target.closest("a, button, input, textarea, select, video, audio, [role=slider], [data-media-double-tap], .sharedEntityCard, .createdEntityCard")) return;
                event.preventDefault();
                performDoubleAction(event.clientX, event.clientY, false);
            }}
        >
            {burst && <ReactionBurst burst={burst} onDone={id => setBurst(current => current?.id === id ? null : current)}/>}
            {isChose && <div className="messChoseButt" style={{
                opacity: isChose ? "1" : "0"
            }}>
                {chosenMess.some(mess => mess.id === m.id) ? <CheckCircle weight="fill" /> : <CheckCircle />}
            </div>}
            <div
                ref={appearRef}
                className={`message ${hasVideo ? "hasVideo" : ""} ${voiceOnly ? "voiceOnly" : ""} ${isMy ? "my" : "ur"} ${isMobile ? "mobile" : ""} ${m.isPending ? "pending" : ""} ${mediaOnly ? "mediaOnly" : ""} ${documentOnly ? "documentOnly" : ""} ${entityOnly ? "entityOnly" : ""} ${mediaOnly && m.files?.length === 1 ? "singleMedia" : ""}`}
            >
                {!isMy && (showNames === undefined || showNames === true) && chatWith?.is_group && <div
                    className="senderName"
                    style={{
                        cursor: isChose ? "default" : "pointer"
                    }}
                    onClick={() => !isChose && navigate(`/acc/${m.sender_nick}`)}
                >
                    {m.sender_name}
                </div>}
                {answer && scrollToMessage && <AnswerMess answer={answer} scrollToMessage={scrollToMessage} />}
                {m.plan_invite_plan_id && m.plan_invite_recipient_id ?
                    <HabitInvitation messageId={m.id} recipientId={m.plan_invite_recipient_id} kind="plan"/> :
                    m.habit_invite_habit_id && m.habit_invite_recipient_id ?
                    <HabitInvitation messageId={m.id} recipientId={m.habit_invite_recipient_id}/> :
                    (!!m.content?.trim() || !!m.entity_type && !!m.entity_id) && <div className={`messageText ${isMobile ? "mobile" : ""}`}>
                    {m.entity_type && m.entity_id ? <>
                        {!!m.content?.trim() && <MessageLinkContent text={m.content} search={searchMess} files={m.files}/>}
                        <SharedEntityCard kind={m.entity_type} id={m.entity_id}/>
                    </> : createdReference ? <CreatedEntityCard item={createdReference}/> : smartSuggestion && onSmartCreate && !isChose && activeHeader === "text" && !searchMess.trim()
                        ? <>
                            {m.content.slice(0, smartSuggestion.start)}
                            <button
                                type="button"
                                className="savedSmartSuggestion"
                                title={t(smartSuggestion.draft.kind === "habit" ? "chatUi.savedCreateActivity" : "chatUi.savedCreatePlan")}
                                aria-label={t(smartSuggestion.draft.kind === "habit" ? "chatUi.savedCreateActivity" : "chatUi.savedCreatePlan")}
                                onClick={event => {
                                    event.stopPropagation();
                                    onSmartCreate();
                                }}
                                onDoubleClick={event => event.stopPropagation()}
                            >{m.content.slice(smartSuggestion.start, smartSuggestion.end)}</button>
                            {m.content.slice(smartSuggestion.end)}
                        </>
                        : <MessageLinkContent text={m.content} search={searchMess} files={m.files} />}
                </div>}
                {m.files && m.files.length > 0 && !sharedWallpaperAttachment(m.content || "", m.files, window.location.origin) && !sharedCompositionAttachment(m.content || "", m.files, window.location.origin) && <MessageFiles files={m.files} m={m} onDoubleTap={(x, y) => performDoubleAction(x, y, true)} />}
                {m.redirected_id && <div className="redirectedMess">
                    <div className="redirectSign">
                        <ShareFat weight="fill" />
                        {t("chatUi.forwarded")}{m.redirected_name ? ` ${t("chatUi.from")}` : ""}&nbsp;
                        <span onClick={() => navigate(`/acc/${m.redirected_nick}`)}>
                            {m.redirected_name}
                        </span>
                    </div>
                    {m.redirected_answer && redir_answer && m.redirected_name && scrollToMessage && <AnswerMess answer={redir_answer} scrollToMessage={scrollToMessage} />}
                    <div className="redirectText">
                        <MessageLinkContent text={m.redirected_content || ""} search={searchMess} files={m.redirected_files}/>
                    </div>
                    {m.redirected_files && m.redirected_files.length > 0 && !sharedWallpaperAttachment(m.redirected_content || "", m.redirected_files, window.location.origin) && !sharedCompositionAttachment(m.redirected_content || "", m.redirected_files, window.location.origin) && <MessageFiles files={m.redirected_files} m={m} onDoubleTap={(x, y) => performDoubleAction(x, y, true)} />}
                </div>}
                <div className="messageStatusBarDiv">
                    {isMy && chatWith ? m.isPending ? <div className="messageReadSign ">
                        <ClockCountdownIcon />
                    </div> : m.read_by.length > 0 ? <div className="messageReadSign read">
                        <CheckCheck />
                    </div> : <div className="messageReadSign unread">
                        <Check />
                    </div> : ""}
                    <div className="messageBar">
                        <span className="messTime">{messageGetTime(m.created_at)}</span>
                        {voiceReceipt && <span className={`voiceReceipt${listened ? " listened" : ""}`} title={t(listened ? isMy ? "chatUi.voiceRecipientListened" : "chatUi.voiceListened" : "chatUi.voiceUnlistened")} aria-label={t(listened ? isMy ? "chatUi.voiceRecipientListened" : "chatUi.voiceListened" : "chatUi.voiceUnlistened")}/> }
                        {m.edited && <span className="editedMess">{t("chatUi.edited")}</span>}
                        {m.is_pinned && <PushPin weight="fill" className="messBarSvg" />}
                        {reactionGroups.length > 0 && <div className="reactions" role="group" aria-label={t("chatUi.chooseReaction")}>
                            {reactionGroups.map(([reaction, users]) => (
                                <button
                                    type="button"
                                    key={reaction}
                                    className={`reactionItem ${ownReactions.includes(reaction) ? "active" : ""}`}
                                    aria-label={`${t(`reactions.${reaction}`)}: ${users.length}`}
                                    aria-pressed={ownReactions.includes(reaction)}
                                    title={t(`reactions.${reaction}`)}
                                    onClick={event => {
                                        event.stopPropagation();
                                        void setReaction(m.id, reaction);
                                    }}
                                >
                                    <span className="reactionItemMain">
                                        <ReactionIcon value={reaction} size={17} />
                                        {users.length >= 4 && <span className="reactionCount">{users.length}</span>}
                                    </span>
                                    <span className="reactionUsers" aria-hidden="true">
                                        {users.slice(0, 4).map(userId => {
                                            const member = chatWith?.is_group
                                                ? chatWith.members.find(member => member.id === userId)
                                                : null;
                                            const name = userId === user.id
                                                ? t("chatUi.you")
                                                : member?.nick || (m.sender_id === userId ? m.sender_name : chatWith?.name || chatWith?.nick || "");
                                            const avatar = userId === user.id
                                                ? user.avatar_url
                                                : chatWith?.is_group
                                                    ? member?.avatar_url || (m.sender_id === userId ? m.sender_avatar_url : "")
                                                    : chatWith?.avatar_url;

                                            return (
                                                <span key={userId} className="reactionUser" title={name}>
                                                    <ReactionAvatar src={avatar}/>
                                                </span>
                                            );
                                        })}
                                    </span>
                                </button>
                            ))}
                        </div>}
                    </div>
                </div>
                {!isMobile && !isChose && !m.isPending && uniqueReactions.length === 0 && <button
                    type="button"
                    className={`reactionButt ${isMy ? "myRB" : "urRB"}`}
                    title={t(`reactions.${emote}`)}
                    aria-label={t(`reactions.${emote}`)}
                    onClick={event => {
                        event.stopPropagation();
                        void setReaction(m.id, emote);
                    }}
                >
                    <ReactionIcon value={emote} size={20} />
                </button>}
                {contextReactionOpen && createPortal(
                    <div
                        ref={reactionPopoverRef}
                        className="reactionPopover"
                        style={reactionPickerPosition}
                    >
                        <ReactionPicker
                            activeReactions={ownReactions}
                            onSelect={reaction => {
                                void setReaction(m.id, reaction);
                                closeMenu();
                            }}
                        />
                    </div>,
                    document.body
                )}
            </div>
        </div>
    );
}
