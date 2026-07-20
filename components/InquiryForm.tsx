"use client";

import { FormEvent, useMemo, useState } from "react";
import { siteContent } from "@/data/site-content";

type FormState = { name: string; contact: string; type: string; description: string };
const initialState: FormState = { name: "", contact: "", type: "", description: "" };

export function InquiryForm() {
  const [form, setForm] = useState(initialState);
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const whatsappUrl = useMemo(() => {
    if (!message) return "";
    const number = siteContent.contact.whatsappNumber.replace(/\D/g, "");
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  }, [message]);

  function update(field: keyof FormState, value: string) { setForm((current) => ({ ...current, [field]: value })); }
  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(["Hello Efratah — I’d like to discuss a collaboration.", `Name: ${form.name}`, `Contact: ${form.contact}`, `Type: ${form.type}`, `Project: ${form.description}`].join("\n"));
    setCopied(false);
  }
  async function copyMessage() { await navigator.clipboard.writeText(message); setCopied(true); }

  return (
    <div className="inquiry-panel">
      <form className="inquiry-form" onSubmit={prepare}>
        <label>Name<input required value={form.name} onChange={(event) => update("name", event.target.value)} /></label>
        <label>Email or phone<input required value={form.contact} onChange={(event) => update("contact", event.target.value)} /></label>
        <label className="wide">What are you planning?
          <select required value={form.type} onChange={(event) => update("type", event.target.value)}>
            <option value="">Choose one</option>
            {siteContent.partnerships.map((item) => <option key={item.title}>{item.title}</option>)}
            <option>Something else</option>
          </select>
        </label>
        <label className="wide">A few details<textarea required rows={4} value={form.description} onChange={(event) => update("description", event.target.value)} /></label>
        <button className="button dark wide" type="submit">Prepare for WhatsApp <span>→</span></button>
      </form>
      {message && <div className="prepared-message" aria-live="polite">
        <p className="kicker">Ready to send</p>
        <pre>{message}</pre>
        <div className="prepared-actions">
          <a className="button whatsapp-button" href={whatsappUrl} target="_blank" rel="noreferrer">Open WhatsApp <span>↗</span></a>
          <button className="copy-button" type="button" onClick={copyMessage}>{copied ? "Copied" : "Copy instead"}</button>
        </div>
        <p className="form-note">WhatsApp opens with this message ready. Until a public number is confirmed, you choose the recipient.</p>
      </div>}
    </div>
  );
}
