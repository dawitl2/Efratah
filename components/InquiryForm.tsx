"use client";

import { FormEvent, useState } from "react";
import { siteContent } from "@/data/site-content";

type FormState = {
  name: string;
  organization: string;
  contact: string;
  type: string;
  dates: string;
  budget: string;
  deliverables: string;
  description: string;
};

const initialState: FormState = { name: "", organization: "", contact: "", type: "", dates: "", budget: "", deliverables: "", description: "" };

export function InquiryForm() {
  const [form, setForm] = useState(initialState);
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);

  function update(field: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const prepared = [
      "Hello Efratah — I’d like to discuss a collaboration.",
      `Name: ${form.name}`,
      `Organization: ${form.organization || "Independent"}`,
      `Contact: ${form.contact}`,
      `Collaboration type: ${form.type}`,
      `Proposed dates: ${form.dates || "To discuss"}`,
      `Budget range: ${form.budget || "To discuss"}`,
      `Expected deliverables: ${form.deliverables || "To discuss"}`,
      `Project: ${form.description}`,
    ].join("\n");
    setMessage(prepared);
    setCopied(false);
  }

  async function copyMessage() {
    await navigator.clipboard.writeText(message);
    setCopied(true);
  }

  return (
    <div className="inquiry-panel">
      <form className="inquiry-form" onSubmit={prepare}>
        <label>Name<input required value={form.name} onChange={(e) => update("name", e.target.value)} /></label>
        <label>Organization<input value={form.organization} onChange={(e) => update("organization", e.target.value)} /></label>
        <label>Email or contact method<input required value={form.contact} onChange={(e) => update("contact", e.target.value)} /></label>
        <label>Collaboration type
          <select required value={form.type} onChange={(e) => update("type", e.target.value)}>
            <option value="">Select one</option>
            {siteContent.partnerships.map((item) => <option key={item.title}>{item.title}</option>)}
          </select>
        </label>
        <label>Proposed dates<input value={form.dates} onChange={(e) => update("dates", e.target.value)} /></label>
        <label>Budget range<input value={form.budget} onChange={(e) => update("budget", e.target.value)} /></label>
        <label className="wide">Expected deliverables<input value={form.deliverables} onChange={(e) => update("deliverables", e.target.value)} /></label>
        <label className="wide">Project description<textarea required rows={5} value={form.description} onChange={(e) => update("description", e.target.value)} /></label>
        <button className="button dark wide" type="submit">Prepare inquiry <span>→</span></button>
      </form>
      {message && (
        <div className="prepared-message" aria-live="polite">
          <p className="kicker">Your message is ready</p>
          <pre>{message}</pre>
          <button className="button gold" type="button" onClick={copyMessage}>{copied ? "Copied" : "Copy message"} <span>↗</span></button>
          <p className="form-note">No inquiry is stored. An approved direct contact channel can be connected later.</p>
        </div>
      )}
    </div>
  );
}
