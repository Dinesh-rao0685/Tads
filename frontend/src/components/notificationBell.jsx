import React, { useState, useRef, useEffect, useContext } from "react";
import { Bell, CheckCheck, Trash2, Volume2, VolumeX } from "lucide-react";
import { AppContext } from "../context/appContext";

const NotificationBell = ({
  onSelectTab,
  darkVariant = false,
  brandVariant = false,
  companyMobileTeal = false,
  driverMobileBlue = false,
}) => {
  const {
    notifications = [],
    unreadCount = 0,
    isSocketConnected = false,
    notificationSoundEnabled = true,
    toggleNotificationSound,
    markAllNotificationsRead,
    markNotificationRead,
    clearNotifications,
  } = useContext(AppContext);

  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleToggle = () => {
    setOpen((prev) => !prev);
  };

  const handleItemClick = (item) => {
    markNotificationRead?.(item.id);
    if (item.targetTab && onSelectTab) {
      onSelectTab(item.targetTab);
    }
    setOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative shrink-0">
      <button
        type="button"
        onClick={handleToggle}
        aria-label="Live notifications"
        className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl lg:rounded-full flex items-center justify-center transition-colors ${
          companyMobileTeal || driverMobileBlue
            ? open
              ? "bg-white/20 text-white lg:bg-slate-900/15 lg:text-slate-900"
              : "text-white/90 hover:text-white hover:bg-white/15 lg:text-slate-700 lg:hover:text-slate-900 lg:hover:bg-slate-900/10"
            : brandVariant
              ? open
                ? "bg-blue-50 text-blue-700 lg:bg-slate-900/15 lg:text-slate-900"
                : "text-slate-600 hover:text-blue-700 hover:bg-blue-50 lg:text-slate-700 lg:hover:text-slate-900 lg:hover:bg-slate-900/10"
              : darkVariant
                ? "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10"
                : open
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:text-blue-700 hover:bg-blue-50"
        }`}
      >
        <Bell className="w-[19px] h-[19px]" strokeWidth={1.9} />
        {unreadCount > 0 ? (
          <span
            className={`absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 shadow-sm ${
              companyMobileTeal
                ? "ring-teal-800 lg:ring-[#e9ecef]"
                : driverMobileBlue
                  ? "ring-blue-700 lg:ring-[#e9ecef]"
                  : brandVariant
                    ? "ring-white lg:ring-[#e9ecef]"
                    : "ring-white"
            }`}
          >
            <span className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-60" />
            <span className="relative">{unreadCount > 9 ? "9+" : unreadCount}</span>
          </span>
        ) : (
          <span
            title={isSocketConnected ? "Real-time connected" : "Connecting..."}
            className={`absolute top-2 right-2 w-2 h-2 rounded-full ring-2 ${
              companyMobileTeal
                ? "ring-teal-800 lg:ring-[#e9ecef]"
                : driverMobileBlue
                  ? "ring-blue-700 lg:ring-[#e9ecef]"
                  : brandVariant
                    ? "ring-white lg:ring-[#e9ecef]"
                    : "ring-white"
            } ${
              isSocketConnected
                ? companyMobileTeal || driverMobileBlue
                  ? "bg-emerald-400 lg:bg-emerald-600"
                  : brandVariant
                    ? "bg-emerald-500 lg:bg-emerald-600"
                    : "bg-emerald-500"
                : companyMobileTeal
                  ? "bg-teal-200 lg:bg-slate-500"
                  : driverMobileBlue
                    ? "bg-blue-200 lg:bg-slate-500"
                    : brandVariant
                      ? "bg-slate-300 lg:bg-slate-500"
                      : "bg-slate-300"
            }`}
          />
        )}
      </button>

      {open && (
        <div className="fixed inset-x-3 top-full mt-2 sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96 sm:max-w-[calc(100vw-2rem)] bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden">
          <div className="px-3.5 sm:px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-sm font-bold text-slate-900 truncate">
                Live Notifications
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                  isSocketConnected
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isSocketConnected ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
                  }`}
                />
                {isSocketConnected ? "Live" : "Offline"}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={toggleNotificationSound}
                aria-label={
                  notificationSoundEnabled
                    ? "Mute notification sound"
                    : "Enable notification sound"
                }
                title={
                  notificationSoundEnabled
                    ? "Sound On (click to mute)"
                    : "Sound Muted (click to enable)"
                }
                className={`p-1.5 rounded-lg transition-colors ${
                  notificationSoundEnabled
                    ? "text-blue-700 bg-blue-50 hover:bg-blue-100"
                    : "text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                }`}
              >
                {notificationSoundEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
              </button>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 transition-colors"
                  title="Mark all as read"
                >
                  <CheckCheck className="w-4 h-4" />
                </button>
              )}
              {notifications.length > 0 && (
                <button
                  type="button"
                  onClick={clearNotifications}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                  title="Clear notifications"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="no-scrollbar max-h-80 overflow-y-auto divide-y divide-slate-100">
            {notifications.length === 0 ? (
              <div className="py-10 px-4 text-center">
                <p className="text-sm font-semibold text-slate-800">
                  No new alerts
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Real-time campaign, proof, and payout updates will appear here.
                </p>
              </div>
            ) : (
              notifications.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleItemClick(item)}
                  className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors flex items-start gap-2.5 ${
                    !item.read ? "bg-blue-50/40" : ""
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                      !item.read ? "bg-blue-700" : "bg-slate-300"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">
                      {item.message}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {new Date(item.createdAt).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
