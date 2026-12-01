const color = (value: string): string | null => {
    const short = /^#([0-9a-f]{3})$/i.exec(value.trim());
    if (short) return short[1].toLowerCase().split("").map(c => c + c).join("");
    const hex = /^#([0-9a-f]{6})$/i.exec(value.trim());
    if (hex) return hex[1].toLowerCase();
    const rgb = /^rgb\(\s*(\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3})\s*\)$/.exec(value.trim());
    if (!rgb) return null;
    const channels = rgb.slice(1).map(Number);
    return channels.every(n => n <= 255) ? channels.map(n => n.toString(16).padStart(2, "0")).join("") : null;
};
export function oneAccPresentationUrl(accent: string, grad: string, theme?: string, innerText = "", accentText = "") {
    const url = new URL("https://oneacc.vercel.app/login");
    url.searchParams.set("service", "at");
    const a = color(accent), g = color(grad);
    if (a) url.searchParams.set("accent", a);
    if (g) url.searchParams.set("grad", g);
    const inner = color(innerText), text = color(accentText);
    if (inner) url.searchParams.set("inner", inner);
    if (text) url.searchParams.set("accentText", text);
    if (theme === "light") url.searchParams.set("theme", "light");
    return url.href;
}
