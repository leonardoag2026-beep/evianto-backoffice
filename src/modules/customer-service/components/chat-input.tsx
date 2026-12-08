import { useState, useRef, useEffect } from 'react';
import { css } from '@emotion/css';
import { MdSend } from 'react-icons/md';

const styles = {
    inputContainer: css`
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 1rem;
        border-top: 1px solid var(--neutral-100);
        background-color: white;

        @media (max-width: 768px) {
            padding: 0.75rem;
        }

        @media (max-width: 480px) {
            padding: 0.5rem;
            gap: 0.35rem;
        }
    `,
    input: css`
        flex: 1;
        padding: 0.75rem 1rem;
        border: 1px solid var(--neutral-100);
        border-radius: 1.5rem;
        font-family: "Montserrat", sans-serif;
        font-size: 0.9rem;
        outline: none;
        transition: border-color 0.2s ease;

        &:focus {
            border-color: var(--primary-400);
        }
    `,
    sendButton: css`
        display: flex;
        align-items: center;
        justify-content: center;
        width: 2.5rem;
        height: 2.5rem;
        border: none;
        border-radius: 50%;
        background-color: var(--primary-500);
        color: white;
        cursor: pointer;
        transition: background-color 0.2s ease;
        flex-shrink: 0;

        &:hover {
            background-color: var(--primary-600);
        }

        &:disabled {
            background-color: var(--neutral-200);
            cursor: not-allowed;
        }
    `,
};

interface ChatInputProps {
    onSend: (content: string) => void;
    disabled?: boolean;
    placeholder?: string;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSend, disabled, placeholder }) => {
    const [message, setMessage] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);
    const prevDisabled = useRef(disabled);

    useEffect(() => {
        if (prevDisabled.current && !disabled) {
            inputRef.current?.focus();
        }
        prevDisabled.current = disabled;
    }, [disabled]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = message.trim();
        if (!trimmed || disabled) return;
        onSend(trimmed);
        setMessage('');
        setTimeout(() => inputRef.current?.focus(), 0);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    return (
        <form className={styles.inputContainer} onSubmit={handleSubmit}>
            <input
                ref={inputRef}
                className={styles.input}
                type="text"
                placeholder={placeholder || 'Digite sua mensagem...'}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={disabled}
            />
            <button
                className={styles.sendButton}
                type="submit"
                disabled={!message.trim() || disabled}
            >
                <MdSend size={18} />
            </button>
        </form>
    );
};

export default ChatInput;
