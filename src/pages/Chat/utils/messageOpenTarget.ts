// Only opening surfaces belong to the message double-tap gesture.
// Invitation responses, apply/remove controls, media controls and author
// labels outside a shared card keep their own behavior.
export function messageOpenTarget(root: HTMLElement, target: Element): HTMLElement | null {
    if (!root.contains(target)) return null;
    const content = target.closest(".messageText, .redirectText, .habitInvitation");
    if (!content || !root.contains(content)) return null;

    const control = target.closest<HTMLElement>("a[href], button, input, textarea, select, [role=button], [role=slider], [contenteditable=true]");
    if (control) {
        if (control.matches(":disabled, [aria-disabled=true], [download]")) return null;
        if (control.matches("a[href]")) {
            const anchor = control as HTMLAnchorElement;
            // Keep browser-native mailto/tel and other schemes on a trusted click.
            return /^https?:$/.test(anchor.protocol) ? control : null;
        }
        return control.matches("button.sharedEntityLink") ? control : null;
    }

    const card = target.closest<HTMLElement>(".sharedEntityCard:not(.sharedEntitySkeleton), .createdEntityCard");
    if (!card || !content.contains(card) && card !== content) return null;
    // The post author link precedes the open link in DOM order.
    // Explicitly prioritize opening the post when its body/padding is tapped.
    const open = card.querySelector<HTMLElement>(".sharedEntityPostOpen")
        ?? card.querySelector<HTMLElement>(".sharedEntityLink, .habitInvitationHabit, a[href]");
    return open && !open.matches(":disabled, [aria-disabled=true], [download]") &&
        (!(open instanceof HTMLAnchorElement) || /^https?:$/.test(open.protocol)) ? open : null;
}
