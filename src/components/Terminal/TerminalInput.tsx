'use client';

import React, { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent, type RefObject } from 'react';
import type { PromptInfo } from '@/lib/terminal/types';
import PromptBar from './PromptBar';

interface TerminalPromptLineProps {
  prompt: PromptInfo;
  value: string;
  onChange: (value: string) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
  onSubmit: () => void;
  /** Dimmed inline suggestion (accept with →). */
  suggestion?: string;
  /** When set, replaces the prompt and masks the input (sudo). */
  secretLabel?: string | null;
  ariaLabel: string;
  id?: string;
  inputRef?: RefObject<HTMLInputElement | null>;
  disabled?: boolean;
  autoFocus?: boolean;
  className?: string;
}

/** Powerline prompt + input with a block cursor drawn over a transparent real <input>. */
export default function TerminalPromptLine({
  prompt, value, onChange, onKeyDown, onSubmit, suggestion = '', secretLabel = null,
  ariaLabel, id, inputRef, disabled = false, autoFocus = false, className = '',
}: TerminalPromptLineProps) {
  const ownRef = useRef<HTMLInputElement>(null);
  const ref = (inputRef ?? ownRef) as RefObject<HTMLInputElement | null>;
  const [caret, setCaret] = useState(0);
  const secret = secretLabel !== null;

  const syncCaret = () => {
    const el = ref.current;
    if (el) setCaret(el.selectionStart ?? el.value.length);
  };

  useLayoutEffect(syncCaret, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onSelection = () => { if (document.activeElement === ref.current) syncCaret(); };
    document.addEventListener('selectionchange', onSelection);
    return () => document.removeEventListener('selectionchange', onSelection);
  }); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (autoFocus && !disabled) ref.current?.focus();
  }, [autoFocus, disabled]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!disabled) onSubmit();
  };

  const position = Math.min(caret, value.length);
  const before = secret ? '' : value.slice(0, position);
  const atCaret = secret ? '' : value.slice(position, position + 1);
  const after = secret ? '' : value.slice(position + 1);

  return (
    <form className={`tm-inputline ${className}`} onSubmit={submit} onClick={() => ref.current?.focus()}>
      {secret ? <span className="tm-secret-label">{secretLabel}</span> : <PromptBar info={prompt} />}
      <div className="tm-field">
        <div className="tm-mirror" aria-hidden="true">
          <span>{before}</span>
          <span className="tm-caret">{atCaret || ' '}</span>
          <span>{after}</span>
          {!secret && position >= value.length && suggestion && <span className="tm-ghost">{suggestion}</span>}
        </div>
        <input
          ref={ref as RefObject<HTMLInputElement>}
          id={id}
          className="tm-input"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={onKeyDown}
          onKeyUp={syncCaret}
          onClick={syncCaret}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          disabled={disabled}
          aria-label={ariaLabel}
          enterKeyHint="go"
        />
      </div>
    </form>
  );
}
