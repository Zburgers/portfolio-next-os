'use client';

import React, { useEffect, useRef, type CSSProperties } from 'react';
import type { Row, Segment, TerminalLine } from '@/lib/terminal/types';
import AsciiMoon from './AsciiMoon';
import MatrixRain from './MatrixRain';
import PromptBar from './PromptBar';

interface TerminalOutputProps {
  lines: TerminalLine[];
  className?: string;
  autoScroll?: boolean;
  /** Called when a clickable `command` segment is activated. */
  onCommand?: (command: string) => void;
}

const stagger = (index: number, step = 18, cap = 440): CSSProperties =>
  ({ '--d': `${Math.min(index * step, cap)}ms` }) as CSSProperties;

function SegmentView({ segment, onCommand }: { segment: Segment; onCommand?: (command: string) => void }) {
  const classes = [
    `tm-t-${segment.tone ?? 'fg'}`,
    segment.bold ? 'tm-b' : '',
    segment.italic ? 'tm-i' : '',
    segment.swatch !== undefined ? 'tm-sw' : '',
    segment.href || segment.command ? 'tm-click' : '',
  ].filter(Boolean).join(' ');
  const style: CSSProperties = {};
  if (segment.color) style.color = segment.color;
  if (segment.background) style.background = segment.background;
  if (segment.swatch !== undefined) style.background = `var(--tm-c${segment.swatch})`;

  if (segment.href) {
    const external = /^https?:/.test(segment.href);
    return (
      <a className={classes} style={style} href={segment.href} title={segment.title}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {segment.text}
      </a>
    );
  }
  if (segment.command && onCommand) {
    return (
      <button type="button" className={classes} style={style} title={segment.title ?? `run: ${segment.command}`}
        onClick={() => onCommand(segment.command!)}>
        {segment.text}
      </button>
    );
  }
  return <span className={classes} style={style} aria-hidden={segment.swatch !== undefined ? true : undefined}>{segment.text}</span>;
}

function RowView({ row, index, onCommand, step }: { row: Row; index: number; onCommand?: (command: string) => void; step?: number }) {
  return (
    <div className="tm-row tm-stream" style={stagger(index, step)}>
      {row.map((segment, i) => <SegmentView key={i} segment={segment} onCommand={onCommand} />)}
    </div>
  );
}

function BlockView({ line, onCommand }: { line: TerminalLine; onCommand?: (command: string) => void }) {
  const block = line.block!;
  if (block.kind === 'matrix') return <MatrixRain />;
  if (block.kind === 'neofetch') {
    return (
      <div className={`tm-nf${block.compact ? ' is-compact' : ''}`}>
        <div className="tm-nf-art" aria-hidden="true">
          {block.animated === 'moon'
            ? <AsciiMoon />
            : block.art.map((row, i) => <RowView key={i} row={row} index={i} step={14} />)}
        </div>
        <div className="tm-nf-info">
          {block.info.map((row, i) => <RowView key={i} row={row} index={i} onCommand={onCommand} step={20} />)}
        </div>
      </div>
    );
  }
  const step = block.rows.length > 24 ? 8 : 16;
  return (
    <div className={`tm-rows${block.nowrap ? ' is-nowrap' : ''}`}>
      {block.rows.map((row, i) => <RowView key={i} row={row} index={i} onCommand={onCommand} step={step} />)}
    </div>
  );
}

export const TerminalLineItem = React.memo(function TerminalLineItem({ line, onCommand }: { line: TerminalLine; onCommand?: (command: string) => void }) {
  if (line.type === 'input' && line.prompt) {
    return (
      <div className="tm-line tm-line-input tm-stream" style={stagger(0)}>
        <PromptBar info={line.prompt} />
        <span className="tm-cmd">{line.command}</span>
      </div>
    );
  }
  if (line.block) return <div className={`tm-line tm-block tm-type-${line.type}`}><BlockView line={line} onCommand={onCommand} /></div>;
  if (line.segments) {
    return (
      <div className={`tm-line tm-type-${line.type}`}>
        <div className="tm-row">{line.segments.map((segment, i) => <SegmentView key={i} segment={segment} onCommand={onCommand} />)}</div>
      </div>
    );
  }
  return <div className={`tm-line tm-row tm-stream tm-type-${line.type}`} style={stagger(0)}>{line.content}</div>;
});

export default function TerminalOutput({ lines, className = '', autoScroll = true, onCommand }: TerminalOutputProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoScroll && containerRef.current) containerRef.current.scrollTop = containerRef.current.scrollHeight;
  }, [lines, autoScroll]);

  return (
    <div ref={containerRef} className={`tm-output ${className}`}>
      {lines.map((line, index) => (
        <TerminalLineItem key={line.id ?? index} line={line} onCommand={onCommand} />
      ))}
    </div>
  );
}
