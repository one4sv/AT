export type AudioWaveform = { bars: number[]; duration: number };
const maxBytes = 8 * 1024 * 1024;
const maxSeconds = 600;
const count = 48;
const cache = new Map<string, AudioWaveform>();

export function waveformBars(channels: Float32Array[], bins = count): number[] {
    const length = channels[0]?.length ?? 0;
    if (!length || bins <= 0) return [];
    const result = Array.from({ length: bins }, (_, i) => {
        const start = Math.floor(i * length / bins);
        const end = Math.max(start + 1, Math.floor((i + 1) * length / bins));
        let sum = 0, samples = 0;
        // Bound the work per bin even for long recordings.
        const stride = Math.max(1, Math.floor((end - start) / 512));
        for (const channel of channels) {
            for (let j = start; j < Math.min(end, channel.length); j += stride) {
                sum += channel[j] * channel[j];
                samples++;
            }
        }
        return samples ? Math.sqrt(sum / samples) : 0;
    });
    const max = Math.max(.001, ...result);
    return result.map(value => Math.min(1, value / max));
}

export async function readAudioWaveform(src: string, signal: AbortSignal): Promise<AudioWaveform | undefined> {
    const hit = cache.get(src);
    if (hit) return hit;
    const url = new URL(src, window.location.href);
    const local = url.protocol === "blob:" && url.origin === window.location.origin;
    if (!local && (url.origin !== window.location.origin || !["http:", "https:"].includes(url.protocol))) return;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!local && connection?.saveData) return;
    if (typeof OfflineAudioContext === "undefined" || signal.aborted) return;
    const response = await fetch(url.href, { signal, credentials: "same-origin" });
    if (!response.ok || Number(response.headers.get("content-length")) > maxBytes || !response.body) {
        await response.body?.cancel();
        return;
    }
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            size += value.byteLength;
            if (size > maxBytes || signal.aborted) { await reader.cancel(); return; }
            chunks.push(value);
        }
    } finally {
        reader.releaseLock();
    }
    if (signal.aborted || !size) return;
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    // Resample to 8 kHz for a compact display-only representation.
    const context = new OfflineAudioContext(1, 1, 8000);
    const decoded = await context.decodeAudioData(bytes.buffer);
    if (signal.aborted || !Number.isFinite(decoded.duration) || decoded.duration <= 0 || decoded.duration > maxSeconds) return;
    const channels = Array.from({ length: decoded.numberOfChannels }, (_, i) => decoded.getChannelData(i));
    const result = { duration: decoded.duration, bars: waveformBars(channels) };
    if (!local) {
        cache.set(src, result);
        if (cache.size > 32) cache.delete(cache.keys().next().value!);
    }
    return result;
}
