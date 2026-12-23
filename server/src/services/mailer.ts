import nodemailer from "nodemailer";
import { env } from "../config/env";
import { AppError } from "../utils/app-error";

export function isMailConfigured(): boolean {
  return Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);
}

export async function sendPasswordResetEmail(to: string, resetUrl: string): Promise<void> {
  if (!isMailConfigured() || !env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    throw new AppError(503, "EMAIL_NOT_CONFIGURED", "Password reset email is not configured.");
  }

  const transport = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  });

  await transport.sendMail({
    from: env.MAIL_FROM ?? env.SMTP_USER,
    to,
    subject: "Reset your Airfare Travel password",
    text: `Use this link to reset your password. It expires in 30 minutes:\n\n${resetUrl}`,
  });
}

export type EnquiryMailDetails = {
  id: string;
  type: string;
  subject: string;
  sourcePage?: string;
  fields: Record<string, string>;
  createdAt: Date;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendEnquiryEmail(details: EnquiryMailDetails): Promise<void> {
  if (!isMailConfigured() || !env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    throw new AppError(503, "EMAIL_NOT_CONFIGURED", "Enquiry email notification is not configured.");
  }

  const transport = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  });

  const fieldEntries = Object.entries(details.fields).filter(([, value]) => value.length > 0);
  const textFields = fieldEntries.map(([key, value]) => `${key}: ${value}`).join("\n");
  const text = [
    "New enquiry received",
    "",
    `Enquiry ID: ${details.id}`,
    `Type: ${details.type}`,
    `Subject: ${details.subject}`,
    `Source page: ${details.sourcePage ?? "/"}`,
    `Received at: ${details.createdAt.toISOString()}`,
    "",
    textFields,
  ].join("\n");

  const htmlRows = [
    ["Enquiry ID", details.id],
    ["Type", details.type],
    ["Subject", details.subject],
    ["Source page", details.sourcePage ?? "/"],
    ["Received at", details.createdAt.toISOString()],
    ...fieldEntries,
  ];
  const html = `<table cellpadding="6" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">${htmlRows
    .map(([key, value]) =>
      `<tr><td style="border:1px solid #ddd"><b>${escapeHtml(key)}</b></td><td style="border:1px solid #ddd">${escapeHtml(value).replace(/\n/g, "<br>")}</td></tr>`,
    )
    .join("")}</table>`;

  const submitterEmail = fieldEntries.find(([key]) =>
    ["email", "customeremail"].includes(key.toLowerCase().replace(/[^a-z]/g, "")),
  )?.[1];

  await transport.sendMail({
    from: env.MAIL_FROM ?? env.SMTP_USER,
    to: env.MAIL_TO ?? "infoairfaretravels10@gmail.com",
    replyTo: submitterEmail,
    subject: `[New Enquiry] ${details.subject}`,
    text,
    html,
  });
}
