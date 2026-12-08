import { useRef, useEffect, useCallback, useState } from 'react';
import type { Conversation } from '../../../api/services/customer-service.service';

export interface NewConversationNotification {
    conversation: Conversation;
    dismissed: boolean;
}

let audioCtx: AudioContext | null = null;
let loopInterval: ReturnType<typeof setInterval> | null = null;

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

function startNotificationLoop() {
    if (loopInterval) return;
    playArpeggio();
    loopInterval = setInterval(playArpeggio, 1200);
}

function stopNotificationLoop() {
    if (loopInterval) {
        clearInterval(loopInterval);
        loopInterval = null;
    }
}

export function playNotificationSound() {
    playArpeggio();
}

export function useNewConversationNotifications(conversations: Conversation[]) {
    const seenIds = useRef<Set<string>>(new Set());
    const [notifications, setNotifications] = useState<NewConversationNotification[]>([]);

    useEffect(() => {
        const pending = conversations.filter(c => c.status === 'pending_human');
        const newOnes = pending.filter(c => !seenIds.current.has(c.id));

        if (newOnes.length > 0) {
            startNotificationLoop();
            setNotifications(prev => [
                ...prev,
                ...newOnes.map(c => ({ conversation: c, dismissed: false })),
            ]);
            newOnes.forEach(c => seenIds.current.add(c.id));
        }

        conversations.forEach(c => seenIds.current.add(c.id));
    }, [conversations]);

    useEffect(() => {
        if (notifications.length === 0) {
            stopNotificationLoop();
        }
    }, [notifications]);

    const dismissNotification = useCallback((conversationId: string) => {
        setNotifications(prev => {
            const next = prev.filter(n => n.conversation.id !== conversationId);
            return next;
        });
    }, []);

    return { notifications, dismissNotification };
}
