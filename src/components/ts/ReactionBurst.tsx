import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import ReactionIcon from "./ReactionIcon";
import "./scss/ReactionBurst.scss";

export type ReactionBurstState = { id: number; x: number; y: number; value: string };

export default function ReactionBurst({ burst, onDone }: { burst: ReactionBurstState; onDone: (id: number) => void }) {
    const done = useRef(onDone);
    done.current = onDone;
    useEffect(() => {
        // Also clean up if the browser suppresses animationend.
        const timer = setTimeout(() => done.current(burst.id), 800);
        return () => clearTimeout(timer);
    }, [burst.id]);

    return createPortal(
        <div key={burst.id} className="atReactionBurst" aria-hidden="true"
            style={{ left: burst.x, top: burst.y }} onAnimationEnd={event => {
                if (event.target === event.currentTarget) done.current(burst.id);
            }}>
            <span className="atReactionMain"><ReactionIcon value={burst.value} size={58}/></span>
            <span className="atReactionSmall left"><ReactionIcon value={burst.value} size={24}/></span>
            <span className="atReactionSmall right"><ReactionIcon value={burst.value} size={30}/></span>
            <span className="atReactionSmall center"><ReactionIcon value={burst.value} size={18}/></span>
        </div>, document.body
    );
}
