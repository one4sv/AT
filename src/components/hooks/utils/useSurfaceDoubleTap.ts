import { useEffect, useRef, type MouseEvent } from "react";

export const doubleTapDelay = 280;
const movementLimit = 8;

// Only one surface owns a pending tap across the document. A different target,
// scrolling or a context gesture cancels it rather than navigating unexpectedly.
type Pending = {
    owner: object;
    element: HTMLElement;
    scope: string;
    identity: object;
    timer: ReturnType<typeof setTimeout>;
    dispose: () => void;
};
let pending: Pending | null = null;

function cancelPending(owner?: object) {
    if (!pending || owner && pending.owner !== owner) return;
    const current = pending;
    pending = null;
    clearTimeout(current.timer);
    current.dispose();
}

export function useSurfaceDoubleTap(scope: string) {
    const owner = useRef({});
    useEffect(() => {
        const current = owner.current;
        return () => cancelPending(current);
    }, [scope]);

    const cancel = () => cancelPending(owner.current);
    const tap = (event: MouseEvent<HTMLElement>, single: () => void, double: () => void, accepts: (target: Element) => boolean, surface?: HTMLElement, identity?: object) => {
        const element = surface ?? event.currentTarget;
        const targetIdentity = identity ?? element;
        if (event.detail === 0) {
            cancelPending();
            single();
            return;
        }
        if (pending?.owner === owner.current && pending.scope === scope && pending.element === element && pending.identity === targetIdentity) {
            cancelPending();
            double();
            return;
        }
        cancelPending();

        let second: { id: number; x: number; y: number } | null = null;
        const stop = () => cancelPending(owner.current);
        const down = (pointer: PointerEvent) => {
            const target = pointer.target;
            if (!(target instanceof Element) || !element.contains(target) || !accepts(target) || !pointer.isPrimary || pointer.button !== 0) {
                stop();
                return;
            }
            if (!pending) return;
            // A second finger/pointer is down. Do not open the post mid-hold;
            // either its click arrives, or a long press/movement cancels both.
            clearTimeout(pending.timer);
            second = { id: pointer.pointerId, x: pointer.clientX, y: pointer.clientY };
            pending.timer = setTimeout(stop, 350);
        };
        const move = (pointer: PointerEvent) => {
            if (second?.id === pointer.pointerId &&
                Math.hypot(pointer.clientX - second.x, pointer.clientY - second.y) >= movementLimit) stop();
        };
        const dispose = () => {
            document.removeEventListener("pointerdown", down, true);
            document.removeEventListener("pointermove", move, true);
            document.removeEventListener("pointercancel", stop, true);
            document.removeEventListener("scroll", stop, true);
            document.removeEventListener("contextmenu", stop, true);
            document.removeEventListener("visibilitychange", stop);
            window.removeEventListener("at-context-gesture-start", stop);
            window.removeEventListener("pagehide", stop);
        };
        const timer = setTimeout(() => {
            const active = element.isConnected && !window.getSelection()?.toString();
            cancelPending(owner.current);
            if (active) single();
        }, doubleTapDelay);
        pending = { owner: owner.current, element, scope, identity: targetIdentity, timer, dispose };
        document.addEventListener("pointerdown", down, true);
        document.addEventListener("pointermove", move, true);
        document.addEventListener("pointercancel", stop, true);
        document.addEventListener("scroll", stop, true);
        document.addEventListener("contextmenu", stop, true);
        document.addEventListener("visibilitychange", stop);
        window.addEventListener("at-context-gesture-start", stop);
        window.addEventListener("pagehide", stop);
    };
    return { tap, cancel };
}
