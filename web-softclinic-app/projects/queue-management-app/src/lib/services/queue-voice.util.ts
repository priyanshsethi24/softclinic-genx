export type QueueVoiceLang = 'en' | 'hi' | 'gu';

export const QUEUE_VOICE_BCP47: Record<QueueVoiceLang, string> = {
    en: 'en-IN',
    hi: 'hi-IN',
    gu: 'gu-IN',
};

let voiceUnlocked = false;
let debugVoice = false;

export function enableVoiceDebug(on: boolean): void { debugVoice = on; }

function log(...args: any[]): void {
    if (debugVoice) {
        // eslint-disable-next-line no-console
        console.log('[queue-voice]', ...args);
    }
}

export function parseLangsParam(raw: string | null | undefined): QueueVoiceLang[] {
    const allowed: QueueVoiceLang[] = ['en', 'hi', 'gu'];
    if (!raw) return ['en', 'hi', 'gu'];
    const out: QueueVoiceLang[] = [];
    for (const part of raw.split(',')) {
        const p = part.trim().toLowerCase();
        const code = (p === 'english' ? 'en' : p === 'hindi' ? 'hi' : p === 'gujarati' ? 'gu' : p) as QueueVoiceLang;
        if (allowed.includes(code) && !out.includes(code)) out.push(code);
    }
    return out.length ? out : ['en', 'hi', 'gu'];
}

function spellTokenForLang(tokenNumber: string, lang: QueueVoiceLang): string {
    if (lang === 'en') return tokenNumber;
    const digits: Record<QueueVoiceLang, string[]> = {
        en: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
        hi: ['शून्य', 'एक', 'दो', 'तीन', 'चार', 'पांच', 'छह', 'सात', 'आठ', 'नौ'],
        gu: ['શૂન્ય', 'એક', 'બે', 'ત્રણ', 'ચાર', 'પાંચ', 'છ', 'સાત', 'આઠ', 'નવ'],
    };
    let out = '';
    for (const ch of tokenNumber) {
        if (ch >= '0' && ch <= '9') out += ' ' + digits[lang][Number(ch)];
        else out += ' ' + ch;
    }
    return out.trim();
}

export function buildTokenCallText(tokenNumber: string, room: string, lang: QueueVoiceLang): string {
    const num = spellTokenForLang(tokenNumber, lang);
    const r = (room || '').trim();
    if (lang === 'hi') {
        return r ? `टोकन ${num}. कृपया ${r} पर जाएं।` : `टोकन ${num}. कृपया काउंटर पर जाएं।`;
    }
    if (lang === 'gu') {
        return r ? `ટોકન ${num}. કૃપા કરીને ${r} પર જાઓ।` : `ટોકન ${num}. કૃપા કરીને કાઉન્ટર પર જાઓ।`;
    }
    return r ? `Token ${num}. Please proceed to ${r}.` : `Token ${num}. Please proceed to the counter.`;
}

function ready(): SpeechSynthesis | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        log('speechSynthesis not available');
        return null;
    }
    return window.speechSynthesis;
}

/** Call from a user-gesture handler (click/touch/keydown) to unlock Chrome's autoplay gate. */
export function unlockVoice(): void {
    const synth = ready();
    if (!synth) return;
    try {
        synth.cancel();
        const u = new SpeechSynthesisUtterance(' ');
        u.volume = 0;
        u.rate = 1;
        synth.speak(u);
        voiceUnlocked = true;
        const voices = synth.getVoices();
        log('unlocked. voices available:', voices.map(v => `${v.name}/${v.lang}`));
    } catch (e) { log('unlock error', e); }
}

export function isVoiceUnlocked(): boolean { return voiceUnlocked; }

let gestureListenerInstalled = false;
/** Installs a one-time document listener that unlocks voice on the first user gesture. */
export function installGestureUnlock(): void {
    if (gestureListenerInstalled || typeof document === 'undefined') return;
    gestureListenerInstalled = true;
    const handler = () => {
        unlockVoice();
        document.removeEventListener('pointerdown', handler, true);
        document.removeEventListener('keydown', handler, true);
        document.removeEventListener('touchstart', handler, true);
    };
    document.addEventListener('pointerdown', handler, true);
    document.addEventListener('keydown', handler, true);
    document.addEventListener('touchstart', handler, true);
    log('gesture unlock listener installed');
}

function pickVoice(synth: SpeechSynthesis, langTag: string): SpeechSynthesisVoice | undefined {
    const voices = synth.getVoices();
    if (!voices.length) return undefined;
    const prefix = langTag.split('-')[0].toLowerCase();
    return voices.find(v => v.lang.toLowerCase() === langTag.toLowerCase())
        ?? voices.find(v => v.lang.toLowerCase().startsWith(prefix + '-'))
        ?? voices.find(v => v.lang.toLowerCase().startsWith(prefix));
}

/** Speaks the same message sequentially in the given languages. */
export function speakTokenCallMultilang(tokenNumber: string, room: string, langs: QueueVoiceLang[]): void {
    const synth = ready();
    if (!synth) return;
    try { synth.resume(); } catch { /* ignore */ }
    const doSpeak = () => {
        try {
            synth.cancel();
            for (const l of langs) {
                const text = buildTokenCallText(tokenNumber, room, l);
                const u = new SpeechSynthesisUtterance(text);
                u.lang = QUEUE_VOICE_BCP47[l];
                const v = pickVoice(synth, u.lang);
                if (v) u.voice = v;
                u.rate = 0.9;
                u.pitch = 1;
                u.volume = 1;
                u.onstart = () => log('utterance start', l, u.lang, v?.name || '(default)', text);
                u.onend = () => log('utterance end', l);
                u.onerror = (e) => log('utterance error', l, e.error);
                synth.speak(u);
            }
            log('queued', langs.length, 'utterance(s). unlocked=', voiceUnlocked);
        } catch (e) { log('speak error', e); }
    };

    if (synth.getVoices().length === 0) {
        log('voices not loaded yet, waiting for voiceschanged');
        const handler = () => {
            window.removeEventListener && (synth as any).removeEventListener?.('voiceschanged', handler);
            doSpeak();
        };
        (synth as any).addEventListener?.('voiceschanged', handler);
        setTimeout(doSpeak, 500);
        return;
    }
    doSpeak();
}
