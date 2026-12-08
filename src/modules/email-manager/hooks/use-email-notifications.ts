import { useRef, useEffect, useCallback, useState } from 'react';
import type { EmailMessage } from '../../../api/services/email.service';

export interface NewEmailNotification {
    email: EmailMessage;
    dismissed: boolean;
}

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        }
        return audioCtx;
    } catch {
        return null;
    }
}

function playArpeggio() {
    const ctx = getAudioContext();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.12, ctx.currentTime + i * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.1);
        osc.stop(ctx.currentTime + i * 0.1 + 0.3);
    });
}

function playNotificationSound(plays = 3) {
    let count = 0;
    playArpeggio();
    count++;
    const interval = setInterval(() => {
        if (count >= plays) {
            clearInterval(interval);
            return;
        }
        playArpeggio();
        count++;
    }, 1200);
}

const SEEN_STORAGE_KEY = 'evianto_email_seen_uids';

function loadSeenUids(): Set<string> {
    try {
        const stored = localStorage.getItem(SEEN_STORAGE_KEY);
        if (stored) return new Set(JSON.parse(stored));
    } catch {}
    return new Set();
}

function saveSeenUids(uids: Set<string>) {
    try {
        localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify([...uids]));
    } catch {}
}

export function useNewEmailNotifications(emails: EmailMessage[]) {
    const seenUids = useRef<Set<string>>(loadSeenUids());
    const [notifications, setNotifications] = useState<NewEmailNotification[]>([]);
    const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

    useEffect(() => {
        const unread = emails.filter(e => !e.seen);
        const newOnes = unread.filter(e => !seenUids.current.has(e.uid));

        if (newOnes.length > 0) {
            playNotificationSound(3);
            setNotifications(prev => [
                ...prev,
                ...newOnes.map(e => ({ email: e, dismissed: false })),
            ]);
            newOnes.forEach(e => {
                seenUids.current.add(e.uid);
                // Auto-dismiss after 10 seconds
                const timer = setTimeout(() => {
                    setNotifications(prev => prev.filter(n => n.email.uid !== e.uid));
                    timersRef.current.delete(e.uid);
                }, 10000);
                timersRef.current.set(e.uid, timer);
            });
        }

        // Track all seen UIDs (even already-read ones) for F5 persistence
        emails.forEach(e => {
            if (e.seen) seenUids.current.add(e.uid);
        });

        saveSeenUids(seenUids.current);
    }, [emails]);

    useEffect(() => {
        if (notifications.length === 0) {
            // Clear any remaining timers
            timersRef.current.forEach(timer => clearTimeout(timer));
            timersRef.current.clear();
        }
    }, [notifications.length]);

    // Cleanup timers on unmount
    useEffect(() => {
        return () => {
            timersRef.current.forEach(timer => clearTimeout(timer));
            timersRef.current.clear();
        };
    }, []);

    const dismissNotification = useCallback((uid: string) => {
        setNotifications(prev => {
            const next = prev.filter(n => n.email.uid !== uid);
            return next;
        });
        const timer = timersRef.current.get(uid);
        if (timer) {
            clearTimeout(timer);
            timersRef.current.delete(uid);
        }
    }, []);

    return { notifications, dismissNotification };
}
