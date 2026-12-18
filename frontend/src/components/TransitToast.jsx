import React, { useState, useRef, useEffect } from "react";
import { resolveValue, toast } from "react-hot-toast";
import { Check, AlertCircle, Loader2, Bell, X } from "lucide-react";
import { playNotificationSound } from "../utils/notificationSound";

const TONE_MAP = {
  success: {
    bar: "bg-emerald-600",
    progress: "bg-emerald-600/80",
    iconWrap: "bg-emerald-50 text-emerald-700 border border-emerald-200/70",
    Icon: Check,
  },
  error: {
    bar: "bg-rose-600",
    progress: "bg-rose-600/80",
    iconWrap: "bg-rose-50 text-rose-600 border border-rose-200/70",
    Icon: AlertCircle,
  },
  loading: {
    bar: "bg-blue-700",
    progress: "bg-blue-700/80",
    iconWrap: "bg-blue-50 text-blue-700 border border-blue-200/70",
    Icon: Loader2,
  },
  blank: {
    bar: "bg-slate-800",
    progress: "bg-slate-700/70",
    iconWrap: "bg-slate-100 text-slate-700 border border-slate-200/80",
    Icon: Bell,
  },
};

const SWIPE_DISMISS_PX = 56;
const SWIPE_VELOCITY_THRESHOLD = 0.25;
const AUTH_ROUTE_PREFIXES = [
  "/login",
  "/driver-login",
  "/company-login",
  "/register",
  "/driver-register",
  "/company-register",
];

const isSilentAuthToast = (toastId) => {
  if (String(toastId || "").startsWith("auth-")) return true;
  if (typeof window === "undefined") return false;
  const path = window.location.pathname || "";
  return AUTH_ROUTE_PREFIXES.some((prefix) => path.startsWith(prefix));
};

const TransitToast = ({ t }) => {
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [swipedOutX, setSwipedOutX] = useState(null);

  const dragStateRef = useRef({
    active: false,
    mode: null, // "touch" | "pointer"
    startX: 0,
    lastX: 0,
    startTime: 0,
  });

  const tone = TONE_MAP[t.type] || TONE_MAP.blank;
  const Icon = tone.Icon;
  const durationMs = typeof t.duration === "number" ? t.duration : 2400;
  const showProgress =
    t.type !== "loading" && Number.isFinite(durationMs) && durationMs > 0;

  useEffect(() => {
    if (t.type !== "loading" && !isSilentAuthToast(t.id)) {
      playNotificationSound();
    }
  }, [t.id, t.type]);

  const beginDrag = (clientX, mode) => {
    dragStateRef.current = {
      active: true,
      mode,
      startX: clientX,
      lastX: clientX,
      startTime: Date.now(),
    };
    setIsDragging(true);
  };

  const moveDrag = (clientX) => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.lastX = clientX;
    setDragX(clientX - dragStateRef.current.startX);
  };

  const finishDrag = (endClientX) => {
    if (!dragStateRef.current.active) return;
    const finalX =
      typeof endClientX === "number" ? endClientX : dragStateRef.current.lastX;
    const deltaX = finalX - dragStateRef.current.startX;
    const elapsed = Math.max(Date.now() - dragStateRef.current.startTime, 1);
    const velocity = Math.abs(deltaX) / elapsed;

    dragStateRef.current.active = false;
    dragStateRef.current.mode = null;
    setIsDragging(false);

    if (
      Math.abs(deltaX) >= SWIPE_DISMISS_PX ||
      (velocity >= SWIPE_VELOCITY_THRESHOLD && Math.abs(deltaX) > 18)
    ) {
      setSwipedOutX(deltaX >= 0 ? 400 : -400);
      toast.dismiss(t.id);
    } else {
      setDragX(0);
    }
  };

  // Dedicated mobile touch handlers for smooth 1:1 horizontal sliding
  const handleTouchStart = (e) => {
    if (e.target.closest("[data-toast-close]")) return;
    const touch = e.touches?.[0];
    if (!touch) return;
    beginDrag(touch.clientX, "touch");
  };

  const handleTouchMove = (e) => {
    if (!dragStateRef.current.active || dragStateRef.current.mode !== "touch") return;
    const touch = e.touches?.[0];
    if (!touch) return;
    moveDrag(touch.clientX);
  };

  const handleTouchEnd = (e) => {
    if (!dragStateRef.current.active || dragStateRef.current.mode !== "touch") return;
    const touch = e.changedTouches?.[0];
    finishDrag(touch ? touch.clientX : dragStateRef.current.lastX);
  };

  // Desktop mouse / pen drag handlers
  const handlePointerDown = (e) => {
    if (e.pointerType === "touch") return;
    if (e.target.closest("[data-toast-close]")) return;
    if (e.button !== undefined && e.button !== 0) return;
    beginDrag(e.clientX, "pointer");
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (e.pointerType === "touch" || dragStateRef.current.mode !== "pointer") return;
    moveDrag(e.clientX);
  };

  const handlePointerUp = (e) => {
    if (e.pointerType === "touch" || dragStateRef.current.mode !== "pointer") return;
    finishDrag(e.clientX);
  };

  const handlePointerCancel = (e) => {
    if (e.pointerType === "touch" || dragStateRef.current.mode !== "pointer") return;
    finishDrag(dragStateRef.current.lastX);
  };

  const translateX = swipedOutX !== null ? swipedOutX : dragX;
  const dragOpacity = isDragging
    ? Math.max(0.2, 1 - Math.abs(dragX) / 160)
    : swipedOutX !== null || !t.visible
      ? 0
      : 1;
  const translateY = t.visible || swipedOutX !== null ? 0 : -10;
  const scale = t.visible && swipedOutX === null ? 1 : 0.96;

  return (
    <div
      style={{
        animation: "transit-toast-enter 220ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className="pointer-events-auto w-full max-w-[360px] sm:max-w-[390px]"
    >
      <div
        {...t.ariaProps}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        style={{
          touchAction: "none",
          transform: `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale})`,
          opacity: dragOpacity,
          transition: isDragging
            ? "none"
            : "transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease",
        }}
        className="relative w-full bg-white border border-slate-200/90 rounded-xl shadow-[0_10px_28px_-6px_rgba(15,23,42,0.14),0_2px_6px_-2px_rgba(15,23,42,0.06)] overflow-hidden select-none touch-none cursor-grab active:cursor-grabbing"
      >
        <div className="flex items-center gap-3 px-3.5 py-3">
          {/* Clean vertical status accent strip */}
          <span
            aria-hidden="true"
            className={`w-1 self-stretch rounded-full shrink-0 ${tone.bar}`}
          />

          {/* Minimal status icon */}
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${tone.iconWrap}`}
          >
            <Icon
              className={`w-4 h-4 ${t.type === "loading" ? "animate-spin" : ""}`}
              strokeWidth={2.2}
            />
          </div>

          {/* Toast message content */}
          <div className="flex-1 min-w-0 text-sm font-medium text-slate-800 leading-snug break-words">
            {resolveValue(t.message, t)}
          </div>

          {/* Manual dismiss button */}
          <button
            type="button"
            data-toast-close="true"
            onClick={(e) => {
              e.stopPropagation();
              toast.dismiss(t.id);
            }}
            aria-label="Dismiss notification"
            className="p-1.5 -mr-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Subtle auto-dismiss timer bar (pauses on hover or swipe) */}
        {showProgress && (
          <div className="h-[2px] w-full bg-slate-100">
            <div
              className={`h-full origin-left ${tone.progress}`}
              style={{
                animation: `transit-toast-progress ${durationMs}ms linear forwards`,
                animationPlayState:
                  isHovered || isDragging || !t.visible ? "paused" : "running",
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default TransitToast;
