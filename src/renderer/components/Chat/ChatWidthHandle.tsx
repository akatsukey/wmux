import { useRef } from 'react';
import { useT } from '../../hooks/useT';

const WIDTH_PROPERTY = '--chat-column-width';
const MIN_WIDTH = 320;
const KEY_STEP = 32;

export function ChatWidthHandle() {
  const t = useT();
  const drag = useRef<{ pointerId: number; x: number; width: number; scale: number; previous: string } | null>(null);
  const label = t('chat.resizeColumn');

  const resize = (chat: HTMLElement, width: number) => {
    const max = chat.clientWidth;
    chat.style.setProperty(WIDTH_PROPERTY, `${Math.min(max, Math.max(MIN_WIDTH, Math.round(width)))}px`);
  };

  return <button
    type="button"
    className="wmux-chat-width-handle"
    aria-label={label}
    aria-keyshortcuts="ArrowLeft ArrowRight"
    title={label}
    onPointerDown={(event) => {
      if (event.button !== 0 || drag.current) return;
      const handle = event.currentTarget;
      const chat = handle.parentElement!;
      const column = chat.querySelector<HTMLElement>('[data-chat-width-anchor]')!;
      const scale = chat.getBoundingClientRect().width / chat.offsetWidth;
      if (!scale) return;
      event.preventDefault();
      handle.setPointerCapture(event.pointerId);
      drag.current = {
        pointerId: event.pointerId,
        x: event.clientX,
        width: column.offsetWidth,
        scale,
        previous: chat.style.getPropertyValue(WIDTH_PROPERTY),
      };
      handle.dataset.dragging = '';
    }}
    onPointerMove={(event) => {
      const start = drag.current;
      if (start?.pointerId !== event.pointerId) return;
      // The column stays centered, so each side moves half the width change.
      const delta = (event.clientX - start.x) / start.scale;
      const chat = event.currentTarget.parentElement!;
      if (delta) resize(chat, start.width + 2 * delta);
      else chat.style.setProperty(WIDTH_PROPERTY, start.previous);
    }}
    onPointerUp={(event) => {
      if (drag.current?.pointerId !== event.pointerId) return;
      drag.current = null;
      delete event.currentTarget.dataset.dragging;
    }}
    onLostPointerCapture={(event) => {
      const start = drag.current;
      if (start?.pointerId !== event.pointerId) return;
      drag.current = null;
      delete event.currentTarget.dataset.dragging;
      event.currentTarget.parentElement!.style.setProperty(WIDTH_PROPERTY, start.previous);
    }}
    onDoubleClick={(event) => event.currentTarget.parentElement!.style.removeProperty(WIDTH_PROPERTY)}
    onClick={(event) => {
      if (event.detail === 0) event.currentTarget.parentElement!.style.removeProperty(WIDTH_PROPERTY);
    }}
    onKeyDown={(event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const chat = event.currentTarget.parentElement!;
      const column = chat.querySelector<HTMLElement>('[data-chat-width-anchor]')!;
      resize(chat, column.offsetWidth + (event.key === 'ArrowRight' ? KEY_STEP : -KEY_STEP));
    }}
  />;
}
