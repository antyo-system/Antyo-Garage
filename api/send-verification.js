/**
 * Serverless Function: Send Email Verification via Resend
 * Endpoint: /api/send-verification
 */

const RESEND_API_KEY = process.env.VITE_RESEND_API_KEY;
const FROM_EMAIL = process.env.VITE_FROM_EMAIL || "noreply@antyogarage.com";

export default async function handler(req, res) {
  // Only allow POST
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { email, token, fullName } = req.body;

  if (!email || !token) {
    return res.status(400).json({ error: "Email and token are required" });
  }

  try {
    const verificationUrl = `${req.headers.origin || "http://localhost:5173"}/verify-email?token=${token}`;

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: email,
        subject: "Verifikasi Email - IA Garage Carwash",
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: #2563eb; color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
              .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
              .button { display: inline-block; background: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
              .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 12px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>🚗 IA Garage Carwash</h1>
              </div>
              <div class="content">
                <h2>Halo ${fullName || "User"},</h2>
                <p>Terima kasih telah mendaftar di IA Garage Carwash!</p>
                <p>Klik tombol di bawah untuk verifikasi email Anda:</p>
                <center>
                  <a href="${verificationUrl}" class="button">Verifikasi Email</a>
                </center>
                <p>Atau copy link berikut ke browser:</p>
                <p style="word-break: break-all; color: #2563eb;">${verificationUrl}</p>
                <p style="margin-top: 30px; color: #6b7280; font-size: 14px;">
                  Link ini berlaku selama 24 jam. Jika Anda tidak mendaftar, abaikan email ini.
                </p>
              </div>
              <div class="footer">
                <p>© ${new Date().getFullYear()} IA Garage Carwash. All rights reserved.</p>
                <p>Powered by <a href="https://lampungnew.com" style="color: #2563eb;">Lampung NEW</a></p>
              </div>
            </div>
          </body>
          </html>
        `,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to send email");
    }

    return res.status(200).json({ success: true, messageId: data.id });
  } catch (error) {
    console.error("Error sending verification email:", error);
    return res.status(500).json({ error: error.message });
  }
}
