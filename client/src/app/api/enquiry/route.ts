import nodemailer from "nodemailer";
import { NextResponse } from "next/server";
import { isEmail } from "@/lib/validation";

export const runtime = "nodejs";

// Simple in-memory rate limit (per server instance): 5 requests / minute / IP.
const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

const clean = (v: unknown, max: number) => String(v ?? "").replace(/[\r\u0000]/g, "").slice(0, max);
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] as string);

export async function POST(req: Request) {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limited(ip)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  let body: { type?: unknown; subject?: unknown; fields?: unknown; sourcePage?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  if (!body.fields || typeof body.fields !== "object") return NextResponse.json({ error: "invalid_body" }, { status: 400 });

  const raw = body.fields as Record<string, unknown>;
  // Honeypot: bots fill this hidden field. Pretend success, send nothing.
  if (clean(raw.company_website, 200)) return NextResponse.json({ ok: true });

  const entries = Object.entries(raw)
    .filter(([k]) => k !== "company_website")
    .slice(0, 40)
    .map(([k, v]) => [clean(k, 60), clean(v, 3000)] as const)
    .filter(([, v]) => v);
  if (entries.length === 0) return NextResponse.json({ error: "empty" }, { status: 400 });

  const fields = Object.fromEntries(entries);
  const replyTo = isEmail(fields.email ?? "") ? fields.email : undefined;
  const subject = `[Website] ${clean(body.subject, 150) || "Enquiry"}`;
  const text = [...entries.map(([k, v]) => `${k}: ${v}`), "", `Type: ${clean(body.type, 60)}`, `Page: ${clean(body.sourcePage, 200)}`].join("\n");
  const html = `<table cellpadding="6" style="font-family:Arial,sans-serif;font-size:14px">${entries
    .map(([k, v]) => `<tr><td><b>${esc(k)}</b></td><td>${esc(v).replace(/\n/g, "<br>")}</td></tr>`)
    .join("")}</table>`;

  try {
    const port = Number(process.env.SMTP_PORT ?? 587);
    const transport = nodemailer.createTransport({
      host,
      port,
      secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465,
      auth: { user, pass },
    });
    await transport.sendMail({
      from: process.env.MAIL_FROM || user,
      to: process.env.MAIL_TO || "infoairfaretravels10@gmail.com",
      replyTo,
      subject,
      text,
      html,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "send_failed" }, { status: 502 });
  }
}
