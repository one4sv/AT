export type VoiceMetadata = { kind: "voice"; duration_ms: number; waveform: number[] };
const recordings = new WeakMap<File, VoiceMetadata>();

export function rememberVoice(file: File, metadata: VoiceMetadata) {
    recordings.set(file, metadata);
    return file;
}
export function voiceMetadata(file: File) {
    return recordings.get(file);
}
export function voiceUploadMetadata(files: File[]) {
    return files.flatMap((file, index) => {
        const metadata = voiceMetadata(file);
        return metadata ? [{ index, ...metadata }] : [];
    });
}

export function normalizeVoiceSamples(samples: number[], count = 48) {
    if (!samples.length) return [];
    const bins = Array.from({ length: count }, (_, index) => {
        const start = Math.floor(index * samples.length / count);
        const end = Math.max(start + 1, Math.floor((index + 1) * samples.length / count));
        const slice = samples.slice(start, end);
        return Math.sqrt(slice.reduce((sum, value) => sum + value * value, 0) / Math.max(1, slice.length));
    });
    const peak = Math.max(.01, ...bins);
    return bins.map(value => Math.round(Math.min(1, value / peak) * 100) / 100);
}

export function voiceMeter(stream: MediaStream) {
    const context = new AudioContext();
    const input = context.createMediaStreamSource(stream);
    const analyser = context.createAnalyser();
    analyser.fftSize = 512;
    const data = new Float32Array(analyser.fftSize);
    input.connect(analyser);
    void context.resume().catch(() => {});
    return {
        read: () => {
            if (context.state !== "running") return null;
            analyser.getFloatTimeDomainData(data);
            let sum = 0;
            for (const sample of data) sum += sample * sample;
            return Math.min(1, Math.sqrt(sum / data.length));
        },
        close: () => {
            input.disconnect();
            analyser.disconnect();
            void context.close().catch(() => {});
        }
    };
}
