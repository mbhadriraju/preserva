"use client";

import { useState, type FormEvent } from "react";

export function Waitlist() {
  const [state, setState] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending" || state === "success") return;
    const form = event.currentTarget;
    setState("sending");
    setMessage("");

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const result = await response.json();
      if (!response.ok) {
        setState("error");
        setMessage(result.error ?? "Couldn’t join the waitlist. Try again.");
        return;
      }
      form.reset();
      setState("success");
      setMessage("You’re on the list. We’ll email you with pilot updates.");
    } catch {
      setState("error");
      setMessage("Couldn’t reach Preserva. Check your connection and try again.");
    }
  }

  return (
    <form className="waitlist-form" onSubmit={submit}>
      <label htmlFor="email">Email address</label>
      <input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required disabled={state === "success"} />
      <label htmlFor="message">Message <span>(optional)</span></label>
      <textarea id="message" name="message" rows={3} maxLength={1500} placeholder="What would you like to know?" disabled={state === "success"} />
      <div hidden><input name="website" tabIndex={-1} autoComplete="off" /></div>
      <button className="button button-primary" disabled={state === "sending" || state === "success"} type="submit">
        {state === "sending" ? "Joining…" : state === "success" ? "Joined waitlist" : "Join the waitlist"}
      </button>
      <p className="fine-print">We’ll use your email for Preserva updates and to reply to your message.</p>
      <p className={`form-status ${state}`} role="status">{message}</p>
    </form>
  );
}
