import { useRef, useCallback, useEffect } from "react";

const DRAG_THRESHOLD_PX = 10;

/**
 * 照護文章橫向列表：拖曳／滑動左右捲動；輕點仍觸發卡片 onClick。
 */
export function useArticleScrollDrag() {
  const scrollRef = useRef(null);
  const dragRef = useRef({
    active: false,
    startX: 0,
    startScroll: 0,
    moved: false,
  });
  const suppressClickRef = useRef(false);
  const moveHandlerRef = useRef(null);
  const upHandlerRef = useRef(null);

  const clearWindowListeners = useCallback(() => {
    if (moveHandlerRef.current) {
      window.removeEventListener("pointermove", moveHandlerRef.current);
      moveHandlerRef.current = null;
    }
    if (upHandlerRef.current) {
      window.removeEventListener("pointerup", upHandlerRef.current);
      window.removeEventListener("pointercancel", upHandlerRef.current);
      upHandlerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearWindowListeners(), [clearWindowListeners]);

  const endDrag = useCallback((e) => {
    const el = scrollRef.current;
    if (el) {
      el.classList.remove("is-dragging");
      if (e?.pointerId != null) {
        try {
          el.releasePointerCapture(e.pointerId);
        } catch {
          /* ignore */
        }
      }
    }
    if (dragRef.current.moved) {
      suppressClickRef.current = true;
    }
    dragRef.current.active = false;
    dragRef.current.moved = false;
    clearWindowListeners();
  }, [clearWindowListeners]);

  const onPointerDown = useCallback(
    (e) => {
      if (e.button !== 0) return;
      const el = scrollRef.current;
      if (!el || !el.contains(e.target)) return;

      suppressClickRef.current = false;
      dragRef.current = {
        active: true,
        startX: e.clientX,
        startScroll: el.scrollLeft,
        moved: false,
      };

      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }

      const onMove = (ev) => {
        if (!dragRef.current.active) return;
        const dx = ev.clientX - dragRef.current.startX;
        if (!dragRef.current.moved && Math.abs(dx) >= DRAG_THRESHOLD_PX) {
          dragRef.current.moved = true;
          el.classList.add("is-dragging");
        }
        if (dragRef.current.moved) {
          el.scrollLeft = dragRef.current.startScroll - dx;
          ev.preventDefault();
        }
      };

      const onUp = (ev) => {
        endDrag(ev);
      };

      moveHandlerRef.current = onMove;
      upHandlerRef.current = onUp;
      window.addEventListener("pointermove", onMove, { passive: false });
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    },
    [endDrag]
  );

  const shouldSuppressClick = useCallback(() => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return true;
    }
    return false;
  }, []);

  return {
    scrollRef,
    onPointerDown,
    shouldSuppressClick,
  };
}
