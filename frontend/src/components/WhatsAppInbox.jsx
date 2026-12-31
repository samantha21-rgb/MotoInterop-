import React, { useCallback, useEffect, useMemo, useState } from "react";
import api from "../api";
import "./WhatsAppInbox.css";

function formatDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function WhatsAppInbox() {
  const [messages, setMessages] = useState([]);
  const [count, setCount] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const loadInbox = useCallback(async (silent = false) => {
    if (!silent) setRefreshing(true);

    try {
      const response = await api.get("/mobility/whatsapp/inbox/");
      const data = response.data || {};
      const received = Array.isArray(data.messages) ? data.messages : [];

      setMessages(received);
      setCount(Number(data.count ?? received.length));
      setError("");
      setLastUpdated(new Date());
    } catch (err) {
      console.error("WhatsApp inbox request failed:", err);

      setError(
        err.response?.data?.detail ||
        "Could not load your WhatsApp messages. Check your connection and try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadInbox();

    const interval = window.setInterval(() => {
      loadInbox(true);
    }, 15000);

    return () => window.clearInterval(interval);
  }, [loadInbox]);

  const filteredMessages = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return messages;

    return messages.filter((message) => {
      const searchable = [
        message.sender_name,
        message.sender,
        message.text,
        message.message_type,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchable.includes(term);
    });
  }, [messages, search]);

  return (
    <main className="wa-inbox">
      <header className="wa-inbox-header">
        <div>
          <span className="wa-inbox-eyebrow">
            MOTOINTEROP · COMMUNICATIONS
          </span>
          <h1>WhatsApp Inbox</h1>
          <p>
            View incoming WhatsApp messages associated with your
            MotoInterop account.
          </p>
        </div>

        <button
          type="button"
          className="wa-refresh-button"
          onClick={() => loadInbox(false)}
          disabled={refreshing}
        >
          <span aria-hidden="true">↻</span>
          {refreshing ? "Refreshing..." : "Refresh inbox"}
        </button>
      </header>

      <section className="wa-inbox-summary">
        <div className="wa-summary-icon" aria-hidden="true">W</div>
        <div>
          <span>RECEIVED MESSAGES</span>
          <strong>{count}</strong>
          <small>Messages available in your inbox</small>
        </div>
        <span className="wa-inbound-label">
          <i /> INBOUND
        </span>
      </section>

      <section className="wa-inbox-content">
        <div className="wa-inbox-toolbar">
          <div>
            <h2>Messages</h2>
            <p>Messages linked to your authenticated account.</p>
          </div>

          <label className="wa-search">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search sender or message..."
              aria-label="Search WhatsApp messages"
            />
          </label>
        </div>

        {error && (
          <div className="wa-error" role="alert">
            {error}
            <button type="button" onClick={() => loadInbox(false)}>
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="wa-empty-state">
            <span className="wa-loading-dot" />
            <h3>Loading your inbox</h3>
            <p>Retrieving your incoming WhatsApp messages.</p>
          </div>
        ) : filteredMessages.length === 0 ? (
          <div className="wa-empty-state">
            <span className="wa-empty-icon" aria-hidden="true">W</span>
            <h3>{search ? "No matching messages" : "Your inbox is empty"}</h3>
            <p>
              {search
                ? "Try another sender name, phone number or search term."
                : "Incoming WhatsApp messages associated with your account will appear here."}
            </p>
          </div>
        ) : (
          <div className="wa-message-list">
            {filteredMessages.map((message) => (
              <article
                className="wa-message-card"
                key={message.provider_message_id || message.id}
              >
                <div className="wa-message-avatar">
                  {(message.sender_name || message.sender || "W")
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div className="wa-message-main">
                  <div className="wa-message-topline">
                    <div>
                      <h3>{message.sender_name || "Unknown sender"}</h3>
                      <span className="wa-sender-number">
                        {message.sender || "Number unavailable"}
                      </span>
                    </div>

                    <time dateTime={message.received_at || message.created_at}>
                      {formatDate(message.received_at || message.created_at)}
                    </time>
                  </div>

                  <p className="wa-message-text">
                    {message.text || `[${message.message_type || "OTHER"} message]`}
                  </p>

                  <div className="wa-message-footer">
                    <span className="wa-type-tag">
                      {message.message_type || "OTHER"}
                    </span>
                    <span>Incoming message</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <footer className="wa-inbox-footer">
          <span>
            Showing {filteredMessages.length} of {messages.length} loaded messages
          </span>
          <span>
            {lastUpdated
              ? `Last synced ${lastUpdated.toLocaleTimeString("en-KE")}`
              : "Not synced yet"}
          </span>
        </footer>
      </section>

      <div className="wa-inbox-note">
        This inbox currently supports receiving and viewing messages.
        Outbound WhatsApp replies and media downloads are not enabled.
      </div>
    </main>
  );
}
