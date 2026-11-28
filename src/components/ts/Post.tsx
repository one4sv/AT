import RichPost, { mediaIds } from "../../pages/Post/RichPost";
import { useLocation, useNavigate } from "react-router";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronRight } from "lucide-react";
import { ChatCircle, Heart, DotsThreeVertical, UserCircle, ShareFatIcon, TargetIcon, CalendarBlankIcon } from "@phosphor-icons/react";
import { isMobile } from "react-device-detect";
import { useBlackout } from "../hooks/BlackoutHook";
import { useMessages } from "../hooks/MessagesHook";
import { useNote } from "../hooks/NoteHook";
import { useAcc } from "../hooks/AccHook";
import { useUser } from "../hooks/UserHook";
import { useSettings } from "../hooks/SettingsHook";
import { useContextMenu } from "../hooks/ContextMenuHook";
import { habitIcon } from "./habitIcon";
import { tags } from "./tags";
import { planAvatarUrl } from "./utils/activityImage";
import { toggleLike, withLike } from "./utils/toggleLike";
import { useSurfaceDoubleTap } from "../hooks/utils/useSurfaceDoubleTap";
import ReactionIcon from "./ReactionIcon";
import HighlightText from "./HighlightText";
import AccPostMedia from "../../pages/Acc/utils/AccPostMedia";
import formatCreated from "../../pages/Acc/utils/formatCreated";
import type { PostType } from "../context/AccContext";
import "../../scss/Post.scss";

interface PostProps {
    post: PostType;
    isMy: boolean;
    expanded?: boolean;
    onLike?: () => void;
    liking?: boolean;
}

export default function Post({ post: sourcePost, isMy, expanded = false, onLike, liking }: PostProps) {
    const { t } = useTranslation("acc");
    const [ post, setLocalPost ] = useState(sourcePost);
    const [ truncated, setTruncated ] = useState(false);
    const { setForwardPost } = useMessages();
    const { showNotification } = useNote();
    const { setBlackout } = useBlackout();
    const { setPosts } = useAcc();
    const { user } = useUser();
    const { privateShow,profileShareToken } = useSettings();
    const { openMenu, menu } = useContextMenu();
    const navigate = useNavigate();
    const location = useLocation();
    const doubleTap = useSurfaceDoubleTap(location.key + ":" + sourcePost.id + ":" + expanded);
    const [burst, setBurst] = useState<{ id: number; x: number; y: number } | null>(null);
    const burstId = useRef(0);
    const divRef = useRef<HTMLDivElement>(null);

    useEffect(() => setLocalPost(sourcePost), [sourcePost]);
    useEffect(() => {
        const node = divRef.current;
        if (!node || expanded) return;
        const measure = () => setTruncated(node.scrollHeight > node.clientHeight + 1);
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(node);
        return () => observer.disconnect();
    }, [post.text, post.content, expanded]);
    const like = async (id: number, onAdded?: () => void) => {
        const userId = user.id;
        if (!userId) return;
        let firstApply = true;
        try {
            await toggleLike("/like",id,userId,post.likes.includes(userId),liked => {
                if (firstApply && liked) onAdded?.();
                firstApply = false;
                const update = (item:PostType) => item.id === id ? {...item,likes:withLike(item.likes,userId,liked)} : item;
                setLocalPost(update);
                setPosts(previous => previous.map(update));
            });
        } catch {
            showNotification("error",t("editor.likeFailed"));
        }
    };

    const postLink = new URL('/post/' + post.id, window.location.origin);
    const inherited = !post.visibility || post.visibility === "inherit";
    const needsToken = post.visibility === "link" || (inherited && privateShow.posts === "link");
    const token = isMy && needsToken ? profileShareToken :
        new URLSearchParams(window.location.search).get("share");
    if (token) postLink.searchParams.set("share",token);
    const postUrl = postLink.href;
    const postPath = postLink.pathname + postLink.search;
    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(postUrl);
            showNotification("success", t("post.linkCopied"));
        } catch {
            showNotification("error", t("post.copyFailed"));
        }
    };
    const share = async () => {
        if (!navigator.share) return copyLink();
        try {
            await navigator.share({ url: postUrl });
        } catch (error) {
            if (!(error instanceof DOMException && error.name === "AbortError")) {
                showNotification("error", t("post.shareFailed"));
            }
        }
    };
    const forward = () => {
        if (!user.id) {
            navigate("/sign");
            return;
        }
        setForwardPost({ id: post.id, text: post.text, author: post.user.username || post.user.nick || "", avatar_url: post.user.avatar_url });
        setBlackout({ seted: true, module: "Redirecting" });
    };
    const openPostMenu = (x: number, y: number) => {
        doubleTap.cancel();
        openMenu(x, y, "post", {
            id: String(post.id),
            name: post.text.slice(0, 40),
            isMy,
            onOpen: expanded ? undefined : () => navigate(postPath),
            func: () => navigate('/post/' + post.id + '/edit'),
            onCopy: () => { void copyLink(); },
            onShare: () => { void share(); },
            onForward: forward
        });
    };

    const likesCount = post.likes?.length || 0;
    const isLiked = post.likes?.includes(user.id!);
    const acceptsTap = (target: Element) => !target.closest(
        "a, button, input, textarea, select, video, audio, [role=button], [contenteditable=true], .postUser, .PostHabit, .PostBottom, .postMediaArea, .AccPostComments, .ContextMenuWrapper"
    );

    return (
        <div
            className={`PostDiv ${expanded ? "postExpanded" : "postPreview"}`}
            onClick={event => {
                if (expanded || menu.visible || window.getSelection()?.toString() ||
                    !(event.target instanceof Element) || !acceptsTap(event.target)) {
                    doubleTap.cancel();
                    return;
                }
                const bounds = event.currentTarget.getBoundingClientRect();
                const position = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
                doubleTap.tap(event, () => navigate(postPath), () => {
                    if (!user.id) {
                        navigate("/sign");
                        return;
                    }
                    if (liking) return;
                    const animate = () => setBurst({ id: ++burstId.current, ...position });
                    if (isLiked) animate();
                    else if (onLike) { onLike(); animate(); }
                    else void like(post.id, animate);
                }, acceptsTap);
            }}
            data-context-menu="true"
            onContextMenu={e => {
                e.preventDefault();
                openPostMenu(e.clientX, e.clientY);
            }}
        >
            <div className={`Post ${isMobile ? "mobile" : ""}`}>
                {burst && <div key={burst.id} className="postReactionBurst" aria-hidden="true"
                    style={{ left: burst.x, top: burst.y }} onAnimationEnd={event => {
                        if (event.target === event.currentTarget) setBurst(current => current?.id === burst.id ? null : current);
                    }}>
                    <span className="postReactionMain"><ReactionIcon value="Heart" size={58}/></span>
                    <span className="postReactionSmall left"><ReactionIcon value="Heart" size={24}/></span>
                    <span className="postReactionSmall right"><ReactionIcon value="Heart" size={30}/></span>
                    <span className="postReactionSmall center"><ReactionIcon value="Heart" size={18}/></span>
                </div>}
                <div className="postHeader" data-context-menu="true" onContextMenu={event => {
                    event.preventDefault();
                    event.stopPropagation();
                    openPostMenu(event.clientX, event.clientY);
                }}>
                    <button type="button" className="postUser" data-context-menu="true" data-context-menu-allow-button="true"
                        onClick={() => navigate('/acc/' + post.user.nick + (token ? '?share=' + encodeURIComponent(token) : ''))}
                        onContextMenu={event => {
                            event.preventDefault();
                            event.stopPropagation();
                            openMenu(event.clientX, event.clientY, "person", {
                                id: post.user.id || "",
                                nick: post.user.nick || "",
                                name: post.user.username || post.user.nick || "",
                                isMy: post.user.id === user.id
                            });
                        }}>
                        <div className="postAvatar">
                            {post.user.avatar_url ? <img src={post.user.avatar_url} alt="" /> : <UserCircle />}
                        </div>
                        <span>{post.user.username || post.user.nick}</span>
                    </button>
                    <button type="button" className="postMenuButton" aria-label={t("post.actions")} aria-haspopup="menu" onClick={event => {
                        event.stopPropagation();
                        const rect = event.currentTarget.getBoundingClientRect();
                        openPostMenu(rect.right, rect.bottom);
                    }}>
                        <DotsThreeVertical weight="bold" />
                    </button>
                </div>
                <div className="PostText" ref={divRef}>
                    {post.content ? <RichPost content={post.content} media={post.media || []} /> : <HighlightText text={post.text} search="" />}
                </div>
                {!expanded && <button
                    className={`postReadMore ${truncated ? "" : "postOpenLink"}`}
                    type="button"
                    onClick={() => navigate(postPath)}
                >
                    {t(truncated ? "post.readMore" : "post.open")}
                </button>}
                {post.habit && <div className="PostHabit" onClick={() => navigate(`/habit/${post.habit?.id}${token ? "?share=" + encodeURIComponent(token) : ""}`)}>
                    <div className="aphIcon">
                        {habitIcon(post.habit)}
                    </div>
                    <div className="aphName">
                        {post.habit.name}
                    </div>
                    <ChevronRight className="aphGo" />
                </div>}
                {post.goal && <div className="PostHabit" role="button" tabIndex={0} onKeyDown={e=>{if(e.key==="Enter")e.currentTarget.click();}} onClick={()=>setBlackout({seted:true,module:"GoalDetails",options:{id:String(post.goal!.id)}})}>
                    <div className="aphIcon"><TargetIcon/></div><div className="aphName">{post.goal.name}</div><ChevronRight className="aphGo"/>
                </div>}
                {post.plan && <div className="PostHabit" role="button" tabIndex={0} onKeyDown={e=>{if(e.key==="Enter")e.currentTarget.click();}} onClick={()=>navigate(`/plan/${post.plan!.id}${token?"?share="+encodeURIComponent(token):""}`)}>
                    <div className="aphIcon">{post.plan.avatar_key?<img className="activityAvatar" src={planAvatarUrl(post.plan.id,post.plan.avatar_key,token)} alt=""/>:(()=>{const Icon=tags.find(item=>item.value===post.plan?.tag)?.icon || CalendarBlankIcon;return <Icon/>;})()}</div><div className="aphName">{post.plan.name}</div><ChevronRight className="aphGo"/>
                </div>}
                <div className="postMediaArea">
                    <AccPostMedia red={false} gallery={post.media} media={post.media?.filter(file => !mediaIds(post.content).includes(file.id || file.url))} />
                </div>
                <div className="PostBottom">
                    <div className="PostInteract">
                        <div
                            className="PostLikes"
                            onClick={() => {
                                if (liking) return;
                                if (!user.id) navigate("/sign");
                                else if (onLike) onLike();
                                else void like(post.id);
                            }}
                        >
                            {isLiked ? <Heart weight="fill" color="#d60000" /> : <Heart />}
                            <span>
                                {likesCount}
                            </span>
                        </div>
                        <div className="PostComment" onClick={() => {
                            if (expanded) document.getElementById("comments")?.scrollIntoView({ block: "start" });
                            else navigate(postPath + "#comments");
                        }}>
                            <ChatCircle />
                            <span>
                                {post.comments_count}
                            </span>
                        </div>
                        <button type="button" className="PostForward"
                            aria-label={t("post.forward")}
                            title={t("post.forward")}
                            onClick={event => {
                                event.stopPropagation();
                                forward();
                            }}>
                            <ShareFatIcon weight="regular" />
                        </button>
                    </div>
                    <div className="PostDate">
                        <span>
                            {formatCreated(post.created_at)}
                        </span>
                    </div>
                </div>
            </div>

        </div>
    );
}
