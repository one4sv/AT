import { ArrowSquareOutIcon } from "@phosphor-icons/react";
import "../scss/oneAccBanner.scss";

export default function OneAccBanner({ section, title, description }: { section: "profile" | "security" | "devices"; title: string; description: string }) {
    return (
        <a className="oneAccSettingsBanner" href={`https://oneacc.vercel.app/#${section}`} target="_blank" rel="noopener noreferrer">
            <img className="oneAccSettingsMark" src="/assets/oneacc-icon.svg" alt=""/>
            <span className="oneAccSettingsCopy">
                <span className="oneAccSettingsTitle">{title}</span>
                <span className="oneAccSettingsDescription">{description}</span>
            </span>
            <ArrowSquareOutIcon size={20} aria-hidden="true"/>
        </a>
    );
}
