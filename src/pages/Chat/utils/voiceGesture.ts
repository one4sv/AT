export const voiceHoldDelay = 350;
export const voiceLockThreshold = 64;
export const voiceCancelDistance = (width: number) => Math.max(120, Math.min(180, width * .45));

export function voiceGestureAction(dx: number, dy: number, started: boolean, cancelDistance = 160): "none" | "cancel" | "lock" {
    if (!started) return Math.hypot(dx, dy) >= 10 ? "cancel" : "none";
    if (dx <= -cancelDistance && Math.abs(dx) >= Math.abs(dy)) return "cancel";
    if (dy <= -voiceLockThreshold && Math.abs(dy) > Math.abs(dx)) return "lock";
    return "none";
}

export function voiceDragPosition(dx: number, dy: number, cancelDistance: number) {
    return { x: Math.max(-cancelDistance, Math.min(0, dx)), y: Math.max(-voiceLockThreshold, Math.min(0, dy)) };
}
