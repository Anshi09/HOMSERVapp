import { useState } from 'react';
import {
  Bell,
  CalendarClock,
  CheckCheck,
  ClipboardList,
  CreditCard,
  MessageSquare,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { EmptyState, SubpageHeader } from '@/src/components/common/UI';
import { useHomeServeStore } from '@/src/store/useHomeServeStore';
import type { NotificationCategory } from '@/src/types';

export function ChatScreen({ bookingId }: { bookingId: string }) {
  const { bookings, messages, sendMessage, goBack } = useHomeServeStore();
  const booking = bookings.find((b) => b.id === bookingId);
  const thread = messages.filter((m) => m.conversationId === bookingId);
  const [draft, setDraft] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendMessage(bookingId, draft);
    setDraft('');
  };

  return (
    <div className="flex min-h-[calc(100vh-140px)] flex-col pb-4 animate-fade-in">
      <SubpageHeader
        title={booking?.professionalName ?? 'Booking chat'}
        subtitle={`${bookingId} · ${booking?.serviceTitle ?? 'Authorized conversation'}`}
        onBack={goBack}
      />

      <div className="mt-4 flex flex-1 flex-col rounded-2xl border border-slate-200 bg-white">
        <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
          {thread.length === 0 ? (
            <EmptyState
              icon={<MessageSquare className="h-5 w-5" />}
              title="Start the conversation"
              description="Share entry instructions, parking details, or questions about the service."
            />
          ) : (
            thread.map((msg) => {
              if (msg.senderRole === 'system') {
                return (
                  <p
                    key={msg.id}
                    className="mx-auto max-w-md rounded-xl bg-slate-100 px-3.5 py-2 text-center text-[11px] leading-relaxed text-slate-600"
                  >
                    {msg.text}
                  </p>
                );
              }
              const isCustomer = msg.senderRole === 'customer';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isCustomer ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      isCustomer
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-slate-100 text-[#0F172A]'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="mt-1 px-1 text-[10px] text-slate-400">
                    {msg.senderName} · {msg.createdAt}
                  </span>
                </div>
              );
            })
          )}
        </div>

        <form
          onSubmit={handleSend}
          className="flex items-center gap-2 border-t border-slate-200 p-3"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write a message about this booking..."
            aria-label="Message text"
            className="h-11 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label="Send message"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2563EB] text-white transition-colors hover:bg-[#1D4ED8] disabled:bg-slate-300"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

export function NotificationsScreen() {
  const { notifications, markNotificationRead, markAllNotificationsRead, navigate } =
    useHomeServeStore();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const iconFor = (cat: NotificationCategory) => {
    switch (cat) {
      case 'quotation':
        return <ClipboardList className="h-4 w-4 text-[#2563EB]" />;
      case 'reminder':
      case 'arrival':
        return <CalendarClock className="h-4 w-4 text-[#0F766E]" />;
      case 'payment':
        return <CreditCard className="h-4 w-4 text-emerald-700" />;
      case 'complaint':
        return <ShieldAlert className="h-4 w-4 text-amber-700" />;
      default:
        return <Bell className="h-4 w-4 text-[#2563EB]" />;
    }
  };

  return (
    <div className="space-y-5 pb-8 animate-fade-in">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A]">Notifications</h1>
          <p className="text-xs text-slate-500">
            {unreadCount > 0 ? `${unreadCount} unread updates` : 'You are all caught up'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-5 w-5" />}
          title="No notifications yet"
          description="Booking updates, quotation alerts, arrival reminders, and receipts appear here."
        />
      ) : (
        <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {notifications.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                markNotificationRead(item.id);
                if (item.targetRoute) navigate(item.targetRoute);
              }}
              className={`flex w-full items-start gap-3.5 px-4 py-4 text-left transition-colors hover:bg-slate-50 ${
                item.read ? 'bg-white' : 'bg-blue-50/40'
              }`}
            >
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100">
                {iconFor(item.category)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-[#0F172A]">{item.title}</p>
                  <span className="shrink-0 text-[11px] text-slate-400">{item.createdAt}</span>
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{item.body}</p>
                {!item.read && (
                  <p className="mt-1 text-[11px] font-semibold text-[#2563EB]">Unread</p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
