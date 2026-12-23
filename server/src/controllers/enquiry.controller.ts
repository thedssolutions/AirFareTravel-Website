import type { RequestHandler } from "express";
import type { ParamsDictionary } from "express-serve-static-core";
import type { ParsedQs } from "qs";
import { Enquiry } from "../models/Enquiry";
import { User } from "../models/User";
import type { EnquiryLocals } from "../validators/enquiry.validator";
import { sendEnquiryEmail } from "../services/mailer";

export const createEnquiry: RequestHandler<
  ParamsDictionary,
  unknown,
  unknown,
  ParsedQs,
  EnquiryLocals
> = async (req, res) => {
  const input = res.locals.validatedEnquiry;

  if (Object.values(input.fields).every((value) => value.length === 0)) {
    res.status(400).json({
      ok: false,
      error: { code: "EMPTY_ENQUIRY", message: "At least one enquiry field must have a value." },
    });
    return;
  }

  if (input.fields.company_website) {
    res.status(201).json({ ok: true, data: { accepted: true } });
    return;
  }

  const fields = Object.fromEntries(
    Object.entries(input.fields).filter(([key, value]) => key !== "company_website" && value.length > 0),
  );
  const submittedEmail = Object.entries(fields).find(([key]) =>
    ["email", "customeremail"].includes(key.toLowerCase().replace(/[^a-z]/g, "")),
  )?.[1].toLowerCase();
  const user = req.auth && submittedEmail
    ? await User.findOne({ _id: req.auth.userId, role: "customer", email: submittedEmail }).select("_id")
    : null;
  const enquiry = await Enquiry.create({
    type: input.type,
    subject: input.subject,
    sourcePage: input.sourcePage,
    fields,
    customerUserId: user?._id,
  });

  try {
    await sendEnquiryEmail({
      id: enquiry.id,
      type: enquiry.type,
      subject: enquiry.subject,
      sourcePage: enquiry.sourcePage,
      fields,
      createdAt: enquiry.createdAt,
    });
  } catch (error) {
    console.error("Failed to send enquiry notification email:", error);
  }

  res.status(201).json({
    ok: true,
    data: {
      id: enquiry.id,
      createdAt: enquiry.createdAt.toISOString(),
    },
  });
};
