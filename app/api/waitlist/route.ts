import nodemailer from "nodemailer";

export const runtime = "nodejs";

const recipients = ["mbhadriraju@bluevalleyk12.net", "imusti@bluevalleyk12.net"];

const unavailable = () =>
  Response.json(
    {
      error: "Waitlist email is temporarily unavailable. Please try again later.",
    },
    { status: 503 }
  );

export async function POST(request: Request) {
  const origin = request.headers.get("origin");

  if (origin && new URL(request.url).origin !== origin) {
    return Response.json(
      { error: "Please use the waitlist form on Preserva." },
      { status: 403 }
    );
  }

  if (Number(request.headers.get("content-length")) > 12288) {
    return Response.json(
      { error: "Your message is too long." },
      { status: 413 }
    );
  }

  let payload: unknown;

  try {
    const body = await request.text();

    if (Buffer.byteLength(body, "utf8") > 12288) {
      return Response.json(
        { error: "Your message is too long." },
        { status: 413 }
      );
    }

    payload = JSON.parse(body);
  } catch {
    return Response.json(
      { error: "Couldn’t read the form. Try again." },
      { status: 400 }
    );
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return Response.json(
      { error: "Couldn’t read the form. Try again." },
      { status: 400 }
    );
  }

  const fields = payload as Record<string, unknown>;

  // Honeypot spam protection
  if (fields.website) {
    return Response.json({ ok: true });
  }

  const email =
    typeof fields.email === "string" ? fields.email.trim() : "";

  const message =
    typeof fields.message === "string" ? fields.message.trim() : "";

  if (
    !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email) ||
    email.length > 254
  ) {
    return Response.json(
      { error: "Enter a valid email address." },
      { status: 400 }
    );
  }

  if (message.length > 1500) {
    return Response.json(
      { error: "Keep your message to 1,500 characters." },
      { status: 400 }
    );
  }

  const user = process.env.SEND_EMAIL?.trim();
  const pass = process.env.EMAIL_PASS?.replace(/\s/g, "");

  if (!user || !pass) {
    console.error("Preserva SMTP credentials are missing.");
    return unavailable();
  }

  const transport = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user,
      pass,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
  });

  try {
    const delivery = await transport.sendMail({
      from: {
        name: "Preserva Waitlist",
        address: user,
      },
      to: [...new Set([...recipients, email])],
      replyTo: user,
      subject: "New Preserva waitlist signup",
      text: `Email: ${email}\n\n${
        message ? `Message:\n${message}` : "No message provided."
      }`,
      disableFileAccess: true,
      disableUrlAccess: true,
    });

    if (delivery.rejected.length > 0) {
      return unavailable();
    }

    return Response.json({ ok: true });
  } catch (error) {
    console.error("Preserva waitlist SMTP delivery failed:", error);
    return unavailable();
  } finally {
    transport.close();
  }
}