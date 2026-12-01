import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { TranslateIcon, InfoIcon, HandshakeIcon, ShieldCheckIcon, AddressBookIcon, QuestionIcon } from "@phosphor-icons/react";

import BetaNotice from "../../../components/ts/BetaNotice";
import BetaArt from "../../../components/ts/BetaArt";

export default function LandingFooter() {
    const { t } = useTranslation("common");

    return (
        <div className="landingFooter">
            <BetaArt background/>
            <a className="o4studio" href="https://one4sv.studio/" target="_blank" rel="noopener noreferrer">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="35 75 235 156" aria-hidden="true">
  <title>one4sv.studio</title>
  <defs>
    <path id="studio-mark-back" d="M200 112H249C263 112 269 123 263 136L228 203C220 217 207 224 192 224H104C90 224 84 216 90 203L98 187C126 156 166 121 200 112Z"/>
    <path id="studio-mark-front" fillRule="evenodd" d="M115 82H192C205 82 211 90 205 103L167 173C159 186 148 193 134 193H56C43 193 37 184 44 171L81 104C90 89 101 82 115 82ZM132 111C118 111 107 118 100 132L82 166C75 180 81 187 92 187H98C126 156 166 121 200 111Z"/>
    <clipPath id="studio-mark-clip"><use href="#studio-mark-back"/></clipPath>
    <filter id="studio-mark-overlap" x="-35%" y="-35%" width="180%" height="190%"><feGaussianBlur stdDeviation="8"/></filter>
  </defs>
  <use href="#studio-mark-back" fill="var(--accent)"/>
  <g clipPath="url(#studio-mark-clip)"><use href="#studio-mark-front" fill="black" opacity=".65" transform="translate(7 8)" filter="url(#studio-mark-overlap)"/></g>
  <use href="#studio-mark-front" fill="var(--accent)"/>
</svg>
                one4sv.studio
            </a>

            <p className="landingFooterNote">{t("footer.description")}</p>
            <BetaNotice className="landingBetaMobile"/>
            <div className="landingFooterLinks">
                <Link to="/info/about"><InfoIcon aria-hidden="true"/>{t("footer.about")}</Link>
                <Link to="/info/terms"><HandshakeIcon aria-hidden="true"/>{t("footer.terms")}</Link>
                <Link to="/info/policy"><ShieldCheckIcon aria-hidden="true"/>{t("footer.policy")}</Link>
                <Link to="/info/contacts"><AddressBookIcon aria-hidden="true"/>{t("footer.contacts")}</Link>
                <Link to="/info/faq"><QuestionIcon aria-hidden="true"/>{t("footer.faq")}</Link>

                <Link to="/settings/language" state={{ from: "/sign" }}><TranslateIcon aria-hidden="true"/>{t("footer.language")}</Link>
            </div>
        </div>
    );
}
