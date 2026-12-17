const nodemailer = require("nodemailer");

let cachedVerifiedSender = null;
let senderCheckedAt = 0;

const resolveBrevoSender = async () => {
  const configured = (process.env.BREVO_SENDER_EMAIL || process.env.EMAIL_USER || "").trim();
  const now = Date.now();

  if (cachedVerifiedSender && now - senderCheckedAt < 10 * 60 * 1000) {
    return cachedVerifiedSender;
  }

  try {
    const response = await fetch("https://api.brevo.com/v3/senders", {
      headers: {
        accept: "application/json",
        "api-key": process.env.BREVO_API_KEY,
      },
    });
    const data = await response.json().catch(() => ({}));
    const activeSenders = (data.senders || []).filter((s) => s.active && s.email);

    if (activeSenders.length > 0) {
      const match = activeSenders.find(
        (s) => s.email.toLowerCase() === configured.toLowerCase()
      );
      if (match) {
        cachedVerifiedSender = match.email;
      } else {
        console.warn(
          `[MAIL] Configured EMAIL_USER (${configured}) is not verified in Brevo; using verified sender ${activeSenders[0].email}.`
        );
        cachedVerifiedSender = activeSenders[0].email;
      }
      senderCheckedAt = now;
      return cachedVerifiedSender;
    }
  } catch (error) {
    console.warn("[MAIL] Could not verify Brevo senders:", error.message);
  }

  return configured;
};

const sendViaGmailSMTP = async ({ email, subject, htmlContent, textContent }) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error("Gmail SMTP credentials are not configured");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const info = await transporter.sendMail({
    from: `"PaperLingo" <${process.env.EMAIL_USER}>`,
    to: email,
    subject,
    text: textContent,
    html: htmlContent,
  });

  console.log(`[MAIL] Gmail SMTP email sent. messageId: ${info.messageId}`);
  return info;
};

const sendOTPEmail = async (email, otp, type) => {
  let subject;
  let heading;
  let purpose;

  if (type === "verify") {
    subject = "PaperLingo - Email Verification OTP";
    heading = "PaperLingo Email Verification";
    purpose = "verifying your PaperLingo account";
  } else if (type === "reset") {
    subject = "PaperLingo - Password Reset OTP";
    heading = "PaperLingo Password Reset";
    purpose = "resetting your PaperLingo password";
  } else {
    throw new Error("Invalid email type");
  }

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6;">
      <h2>${heading}</h2>
      <p>Hello,</p>
      <p>Your OTP for ${purpose} is:</p>
      <h1 style="letter-spacing: 8px; font-size: 32px;">${otp}</h1>
      <p>This OTP will expire in 10 minutes.</p>
      <p>If you did not request this, you can safely ignore this email.</p>
    </div>
  `;
  const textContent = `Your OTP for ${purpose} is ${otp}. It expires in 10 minutes.`;

  if (process.env.BREVO_API_KEY) {
    const senderEmail = await resolveBrevoSender();
    if (!senderEmail) {
      throw new Error("No verified sender email is configured for Brevo.");
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          accept: "application/json",
          "content-type": "application/json",
          "api-key": process.env.BREVO_API_KEY,
        },
        body: JSON.stringify({
          sender: { name: "PaperLingo", email: senderEmail },
          to: [{ email }],
          subject,
          htmlContent,
          textContent,
        }),
        signal: controller.signal,
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        console.log(`[MAIL] ${type} email sent via Brevo from ${senderEmail}. messageId: ${data.messageId}`);
        return data;
      }

      const rawMsg = data.message || "unknown error";
      console.error(`[MAIL] Brevo error ${response.status}: ${rawMsg}`);

      if (process.env.EMAIL_PASS) {
        return await sendViaGmailSMTP({ email, subject, htmlContent, textContent });
      }

      if (response.status === 401 && /unrecognised IP address|authorised_ips/i.test(rawMsg)) {
        const err = new Error(
          "Email service blocked this server IP in Brevo. Disable IP restriction or add this IP in Brevo -> Security -> Authorised IPs."
        );
        err.code = "EMAIL_IP_BLOCKED";
        throw err;
      }

      const err = new Error(`Email service error (${response.status}): ${rawMsg}`);
      err.code = "EMAIL_SEND_FAILED";
      throw err;
    } catch (error) {
      if (error.code === "EMAIL_IP_BLOCKED" || error.code === "EMAIL_SEND_FAILED") {
        throw error;
      }
      console.error("[MAIL] Brevo sending failed:", error.message);
      if (process.env.EMAIL_PASS) {
        return await sendViaGmailSMTP({ email, subject, htmlContent, textContent });
      }
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }

  if (process.env.EMAIL_PASS && process.env.EMAIL_USER) {
    return await sendViaGmailSMTP({ email, subject, htmlContent, textContent });
  }

  throw new Error("Email credentials (BREVO_API_KEY / EMAIL_USER) are missing on the server.");
};

module.exports = { sendOTPEmail };
