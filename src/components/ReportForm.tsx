import { FormEvent, useRef, useState } from "react";
import { track } from "../analytics";
import { HUBSPOT_FIELD_NAMES, HUBSPOT_SUBMIT_URL, REPORT_EMAIL } from "../config";

type Status = "idle" | "submitting" | "success" | "error" | "wait" | "invalid";

const MIN_MS = 4000;

function hutk(): string | undefined {
  const match = document.cookie.match(/(?:^|;\s*)hubspotutk=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : undefined;
}

export function ReportForm() {
  const opened = useRef(Date.now());
  const touched = useRef(false);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (String(data.get("website") || "").trim()) return;

    const first = String(data.get(HUBSPOT_FIELD_NAMES.firstName) || "").trim();
    const last = String(data.get(HUBSPOT_FIELD_NAMES.lastName) || "").trim();
    const email = String(data.get(HUBSPOT_FIELD_NAMES.email) || "").trim();

    if (!touched.current || Date.now() - opened.current < MIN_MS) {
      setStatus("wait");
      setMessage("Please take a moment and send it again.");
      return;
    }
    if (!first || !last || !email) {
      setStatus("invalid");
      setMessage("First name, last name, and email are required.");
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setStatus("invalid");
      setMessage("That email address does not look right.");
      return;
    }

    setStatus("submitting");
    setMessage("");
    const token = hutk();
    const context: { hutk?: string; pageUri: string; pageName: string } = {
      pageUri: window.location.href,
      pageName: document.title,
    };
    if (token) context.hutk = token;

    try {
      const response = await fetch(HUBSPOT_SUBMIT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fields: [
            { name: HUBSPOT_FIELD_NAMES.firstName, value: first },
            { name: HUBSPOT_FIELD_NAMES.lastName, value: last },
            { name: HUBSPOT_FIELD_NAMES.email, value: email },
          ],
          context,
        }),
      });
      if (!response.ok) throw new Error(String(response.status));
      form.reset();
      touched.current = false;
      setStatus("success");
      setMessage("Thanks. I have your email and will send the report as soon as it is ready.");
      track("report_form_submit");
    } catch {
      setStatus("error");
      setMessage(`That did not go through. Please email ${REPORT_EMAIL} and I will send the report directly.`);
    }
  }

  return (
    <section className="paper" id="report" aria-labelledby="report-heading">
      <div className="wrap narrow form-panel">
        <h2 id="report-heading">Get the full report</h2>
        <p>
          The December report is being finalized; leave your email and it will come to you as soon as it is ready.
        </p>
        {status === "success" ? (
          <p className="form-status" role="status">{message}</p>
        ) : (
          <form id="report-form" onSubmit={onSubmit} onInput={() => { touched.current = true; }} noValidate>
            <div className="hp" aria-hidden="true">
              <label htmlFor="company-website">Company website</label>
              <input id="company-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>
            <div className="name-row">
              <div>
                <label htmlFor="given-name">First name</label>
                <input id="given-name" name={HUBSPOT_FIELD_NAMES.firstName} type="text" autoComplete="given-name" required />
              </div>
              <div>
                <label htmlFor="family-name">Last name</label>
                <input id="family-name" name={HUBSPOT_FIELD_NAMES.lastName} type="text" autoComplete="family-name" required />
              </div>
            </div>
            <div>
              <label htmlFor="email">Email</label>
              <input id="email" name={HUBSPOT_FIELD_NAMES.email} type="email" autoComplete="email" required />
            </div>
            <button className="btn-primary" type="submit" disabled={status === "submitting"}>
              {status === "submitting" ? "Sending" : "Email me the report"}
            </button>
            <p className="form-status" role="status" aria-live="polite">{message}</p>
          </form>
        )}
        <p>
          Or email <a href={`mailto:${REPORT_EMAIL}`}>{REPORT_EMAIL}</a> and I will send the report directly.
        </p>
      </div>
    </section>
  );
}
