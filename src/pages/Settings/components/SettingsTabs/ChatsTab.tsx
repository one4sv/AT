import { useEffect, useState } from "react";
import { useSettings } from "../../../../components/hooks/SettingsHook";
import { useUpSettings } from "../../../../components/hooks/UpdateSettingsHook";
import EmojiNet from "../../../../components/ts/EmojiNet";
import RadioGroup from "../../../../components/ts/RadioGroup";
import { reactionsArr } from "../../../../components/ts/utils/emojies";
import { useTranslation } from "react-i18next";
import HighlightText from "../../../../components/ts/HighlightText";
import Toggler from "../../../../components/ts/Toggler";
import TA from "../../../../components/ts/TA";
import { useNote } from "../../../../components/hooks/NoteHook";
import { api } from "../../../../components/ts/api";
import type { ChatWelcomeSettings } from "../../../../components/context/SettingsContext";
import "../../scss/ChatWelcomeSettings.scss";

import SectionArt from "../../../../components/ts/SectionArt";
import useLocalStorage from "../../../../components/hooks/utils/useLocalStorage";

export default function ChatsTab({ search }: { search: string }) {
    const { t } = useTranslation("settings");
    const { setNewEmote, setNewMessdb } = useUpSettings();
    const { emote, messdb, chatWelcome, setChatWelcome, settingsLoaded, voiceSpeed, setVoiceSpeed, voicePauseOffscreen, setVoicePauseOffscreen, voicePreload, setVoicePreload, voiceAutoNext, setVoiceAutoNext } = useSettings();
    const { showNotification } = useNote();
    const [ welcomeDraft, setWelcomeDraft ] = useState<ChatWelcomeSettings>(chatWelcome);
    const [ savingWelcome, setSavingWelcome ] = useState(false);
    const [ savedSuggestions, setSavedSuggestions ] = useLocalStorage("chat_saved_suggestions", true);
    const [ enterToSend, setEnterToSend ] = useState(() => localStorage.getItem("at_chat_enter_to_send") !== "false");
    const [ sendTypingStatus, setSendTypingStatus ] = useState(() => localStorage.getItem("at_chat_send_typing") !== "false");
    const changeEnterToSend = (value: boolean) => {
        localStorage.setItem("at_chat_enter_to_send", String(value));
        setEnterToSend(value);
    };
    const changeSendTypingStatus = (value: boolean) => {
        localStorage.setItem("at_chat_send_typing", String(value));
        setSendTypingStatus(value);
    };

    useEffect(() => {
        setWelcomeDraft(chatWelcome);
    }, [chatWelcome]);

    const saveWelcome = async (override?: ChatWelcomeSettings) => {
        if (savingWelcome || !settingsLoaded) return;

        const source = override ?? welcomeDraft;
        const next: ChatWelcomeSettings = {
            enabled: source.enabled,
            text: source.text.trim()
        };
        if (next.enabled && !next.text) return;

        setSavingWelcome(true);
        try {
            const res = await api.post("updatesettings", { chat_welcome: next });
            if (!res.data?.success) throw new Error("Could not save greeting");
            setChatWelcome(next);
            showNotification("success", t("chats.welcomeSaved"));
        } catch {
            showNotification("error", t("chats.welcomeSaveError"));
        } finally {
            setSavingWelcome(false);
        }
    };

    const changeWelcomeEnabled = (enabled: boolean) => {
        const next = { ...welcomeDraft, enabled };
        setWelcomeDraft(next);
        if (enabled && !next.text.trim()) return;
        void saveWelcome(next);
    };

    const changedWelcome = welcomeDraft.enabled !== chatWelcome.enabled || welcomeDraft.text !== chatWelcome.text;
    const invalidWelcome = welcomeDraft.enabled && !welcomeDraft.text.trim();

    const doubleClickArr = [
        { label: t("chats.reaction"), value: "reaction" },
        { label: t("chats.answer"), value: "answer" },
        { label: t("chats.select"), value: "select" },
    ];

    return (
        <div className="settingTab">
            {!search.trim() && <SectionArt theme="chats"/>}
            <div className="settingInnerDiv">
                <div className="settingHeader">
                    {t("chats.header")}
                </div>
                <div className="settingInnerWrapper">
                    <div className="settingSpan"><HighlightText text={t("chats.defaultReaction")} search={search} /></div>
                    <div className="chatTabSLDiv">
                        <EmojiNet list={reactionsArr} val={emote} newVal={(val) => setNewEmote(val)} id="defaultReaction"/>
                    </div>
                </div>
                <div className="settingInnerWrapper">
                    <div className="settingSpan"><HighlightText text={t("chats.doubleClick")} search={search} /></div>
                    <div className="chatTabSLDiv">
                        <RadioGroup list={doubleClickArr} val={messdb} newVal={(val) => setNewMessdb(val)} id="doubleClick"/>
                    </div>
                </div>
            </div>
            <div className="settingInnerDiv" data-setting-id="enterToSend">
                <div className="settingHeader">
                    <HighlightText text={t("chats.keyboardTitle")} search={search}/>
                </div>
                <div className="settingInnerList">
                    <div className="settingTogglerDiv" onClick={() => changeEnterToSend(!enterToSend)}>
                        <span>{t("chats.enterToSend")}</span>
                        <Toggler state={enterToSend} onToggle={changeEnterToSend} stopPropagation={true}/>
                    </div>
                </div>
                <div className="settingHint">{t("chats.enterToSendHint", {
                    shortcut: enterToSend ? t("chats.shiftEnter") : t("chats.ctrlEnter")
                })}</div>
            </div>
            <div className="settingInnerDiv" data-setting-id="sendTypingStatus">
                <div className="settingHeader">
                    <HighlightText text={t("chats.typingTitle")} search={search}/>
                </div>
                <div className="settingInnerList">
                    <div className="settingTogglerDiv" onClick={() => changeSendTypingStatus(!sendTypingStatus)}>
                        <span>{t("chats.sendTypingStatus")}</span>
                        <Toggler state={sendTypingStatus} onToggle={changeSendTypingStatus} stopPropagation={true}/>
                    </div>
                </div>
                <div className="settingHint">{t("chats.typingHint")}</div>
            </div>
            <div className="settingInnerDiv" data-setting-id="savedSmartSuggestions">
                <div className="settingHeader">
                    <HighlightText text={t("chats.savedTitle")} search={search}/>
                </div>
                <div className="settingInnerList">
                    <div className="settingTogglerDiv" onClick={() => setSavedSuggestions(value => !value)}>
                        <span>{t("chats.savedSmartSuggestions")}</span>
                        <Toggler state={savedSuggestions} onToggle={setSavedSuggestions} stopPropagation={true}/>
                    </div>
                </div>
                <div className="settingHint">{t("chats.savedSmartHint")}</div>
            </div>
            <div className="settingInnerDiv" data-setting-id="voicePlayback">
                <div className="settingHeader"><HighlightText text={t("chats.voicePlayback")} search={search}/></div>
                <div className="settingInnerWrapper">
                    <div className="settingSpan"><HighlightText text={t("chats.voiceSpeed")} search={search}/></div>
                    <RadioGroup id="voiceSpeed" list={[1,1.5,2].map(rate => ({label: rate + "×", value:String(rate)}))} val={String(voiceSpeed)} newVal={value => setVoiceSpeed(Number(value))}/>
                </div>
                <div className="settingInnerList">
                    {[
                        {id:"voiceAutoNext", value:voiceAutoNext, set:setVoiceAutoNext},
                        {id:"voicePauseOffscreen", value:voicePauseOffscreen, set:setVoicePauseOffscreen},
                        {id:"voicePreload", value:voicePreload, set:setVoicePreload}
                    ].map(item => <div key={item.id} className="settingTogglerDiv" data-setting-id={item.id} onClick={() => item.set(!item.value)}>
                        <span><HighlightText text={t("chats." + item.id)} search={search}/></span><Toggler state={item.value} onToggle={item.set} stopPropagation/>
                    </div>)}
                </div>
            </div>
            <div className="settingInnerDiv" data-setting-id="welcomeMessage">
                <div className="settingHeader">
                    <HighlightText text={t("chats.welcomeTitle")} search={search}/>
                </div>
                <div className="settingHint">{t("chats.welcomeHint")}</div>
                <div className="settingInnerList">
                    <div
                        className="settingTogglerDiv"
                        onClick={() => {
                            if (!savingWelcome && settingsLoaded) changeWelcomeEnabled(!welcomeDraft.enabled);
                        }}
                    >
                        <span>{t("chats.welcomeEnable")}</span>
                        <Toggler
                            state={welcomeDraft.enabled}
                            disable={savingWelcome || !settingsLoaded}
                            stopPropagation
                            onToggle={changeWelcomeEnabled}
                        />
                    </div>
                </div>
                <div className="chatWelcomeSettings">
                    <label htmlFor="chatWelcomeText">{t("chats.welcomeText")}</label>
                    <TA
                        id="chatWelcomeText"
                        value={welcomeDraft.text}
                        maxLength={500}
                        maxHeight={20}
                        minHeight={5}
                        disabled={savingWelcome || !settingsLoaded}
                        placeholder={t("chats.welcomePlaceholder")}
                        onChange={event => setWelcomeDraft(current => ({ ...current, text: event.target.value }))}
                    />
                    <div className="chatWelcomeSettingsBottom">
                        <span className={invalidWelcome ? "chatWelcomeInvalid" : ""}>
                            {invalidWelcome
                                ? t("chats.welcomeRequired")
                                : t("chats.welcomeLength", { count: welcomeDraft.text.length })}
                        </span>
                        <button
                            type="button"
                            disabled={!settingsLoaded || savingWelcome || !changedWelcome || invalidWelcome}
                            onClick={() => void saveWelcome()}
                        >
                            {savingWelcome ? t("chats.welcomeSaving") : t("chats.welcomeSave")}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}