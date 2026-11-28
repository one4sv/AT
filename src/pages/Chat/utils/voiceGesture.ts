export const voiceHoldDelay = 350;
export const voiceSlideThreshold = 64;

export function voiceGestureAction(dx: number, dy: number, started: boolean): "none" | "cancel" | "lock" {
    if (!started) return Math.hypot(dx, dy) >= 10 ? "cancel" : "none";
    if (dx <= -voiceSlideThreshold && Math.abs(dx) >= Math.abs(dy)) return "cancel";
    if (dy <= -voiceSlideThreshold && Math.abs(dy) > Math.abs(dx)) return "lock";
    return "none";
}
