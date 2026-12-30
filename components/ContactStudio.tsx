"use client";

import { useRef, useState, type FormEvent } from "react";
import { PointerCat } from "./MotionFx";

const formId = process.env.NEXT_PUBLIC_FORMSPREE_ID?.trim() || "";
const configured = /^[a-zA-Z0-9]{6,32}$/.test(formId) && formId !== "YOUR_FORM_ID";
type Status = "idle" | "sending" | "sent" | "error";

export default function ContactStudio({ motion, onCV }: { motion: boolean; onCV: () => void }) {
  const [status, setStatus] = useState<Status>("idle");
  const [notice, setNotice] = useState("");
  const busy = useRef(false);
  const [topic, setTopic] = useState("Project collaboration");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || !configured) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();
    if (!name || !email || !message) { setStatus("error"); setNotice("Please complete all fields."); return; }
    if (String(data.get("_gotcha") || "").trim()) { setStatus("error"); setNotice("Submission could not be accepted."); return; }
    busy.current = true;
    setStatus("sending");
    setNotice("Sending your message…");
    try {
      // The public form ID is not an API secret. Recipient is configured in the provider dashboard.
      const response = await fetch("https://formspree.io/f/" + formId, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject: topic, message, _gotcha: "" }),
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.ok !== true) throw Error("Submission failed");
      setStatus("sent");
      setNotice("Message submitted successfully. Thank you for reaching out!");
      form.reset();
      setTopic("Project collaboration");
    } catch {
      setStatus("error");
      setNotice("Could not submit the message. Your draft is still here; please try again.");
    } finally { busy.current = false; }
  }

  return <div className="contact-studio" data-contact-state={status}>
    <div className="contact-info" data-reveal>
      <p className="section-kicker"><span/> The end of side A</p>
      <h2>Let's<br/><em>talk.</em></h2>
      <p>Have a project, research collaboration, opportunity, or something to share? Send me a message.</p>
      <button className="cta yellow" onClick={onCV}>View CV <span>+</span></button>
      <div className="contact-visual">
        <div className="contact-orbit" aria-hidden="true"><i/><i/><i/><span className="contact-letter">@</span><small><svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M7 17L17 7M7 7H17V17"/></svg></small></div>
        <PointerCat motion={motion}/>
      </div>
    </div>
    <div className="contact-panel" data-reveal>
      <div className="contact-panel-head"><span>SYZOTA / CONTACT</span><span className="contact-signal"><i/>{status==="sending"?"TRANSMITTING":status==="sent"?"MESSAGE SENT":configured?"OPEN":"SETUP NEEDED"}</span></div>
      <form className="contact-form" onSubmit={submit} aria-label="Send a message">
        <h3>Send a message</h3>
        <div className="contact-fields">
          <label>Your name<input name="name" autoComplete="name" placeholder="Name" required maxLength={100}/></label>
          <label>Your email<input name="email" autoComplete="email" placeholder="you@example.com" required type="email" maxLength={254}/></label>
        </div>
        <label>Subject<select name="subject" value={topic} onChange={e=>setTopic(e.target.value)}>
          {["Project collaboration","Research & academia","Job or internship opportunity","General inquiry"].map(t=><option key={t}>{t}</option>)}
        </select></label>
        <label>Message<textarea name="message" placeholder="Tell me what you have in mind…" rows={5} required maxLength={3000}/></label>
        <div className="contact-gotcha" aria-hidden="true"><label>Leave empty<input name="_gotcha" tabIndex={-1} autoComplete="off"/></label></div>
        <button type="submit" className="contact-send" disabled={!configured||status==="sending"}><span>{status==="sending"?"Sending…":status==="sent"?"Send another message":"Send message"}</span><b aria-hidden="true">{status==="sent"?"✓":(<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M7 17L17 7M7 7H17V17"/></svg>)}</b></button>
        <p className="contact-privacy">Your name, email, and message are processed by Formspree to deliver your inquiry. Please avoid sending confidential information.</p>
        <p className="contact-status" role="status" aria-live="polite">{!configured?"Message delivery is not configured yet.":notice}</p>
      </form>
    </div>
  </div>;
}
