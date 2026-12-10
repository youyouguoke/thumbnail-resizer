"use client";

import { useState } from "react";
import type { UiStrings } from "@/lib/ui-strings";

export default function ContactForm({ strings: t }: { strings: UiStrings }) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState(t.contactStatusIdle);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    try {
      const res = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, message }),
      });
      setStatus(res.ok ? t.contactOk : t.contactFail);
      if (res.ok) {
        setEmail("");
        setMessage("");
      }
    } catch {
      setStatus(t.contactFail);
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="contact-form" data-shipsite-contact onSubmit={submit}>
      <h2>{t.contactFormTitle}</h2>
      <div className="field">
        <label htmlFor="contact-email">{t.contactEmailLabel}</label>
        <input
          id="contact-email"
          name="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
        />
      </div>
      <div className="field">
        <label htmlFor="contact-message">{t.contactMessageLabel}</label>
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>
      <button type="submit" className="primary" aria-busy={sending} disabled={sending}>
        {sending ? t.contactSending : t.contactSend}
      </button>
      <p data-shipsite-status role="status" aria-live="polite">
        {status}
      </p>
    </form>
  );
}
