import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_SECURE === "true", // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendOtpEmail(email: string, otp: string) {
  const mailOptions = {
    from: `"Nego AI Verification" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
    to: email,
    subject: "Your Nego AI Verification Code",
    html: `
      <div style="font-family: 'Geist', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; border: 1px solid #e5e7eb; border-radius: 24px;">
        <div style="text-align: center; margin-bottom: 32px;">
           <div style="background-color: #00BC7D; width: 48px; h-48px; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; padding: 12px;">
              <span style="color: white; font-weight: 900; font-size: 24px;">N</span>
           </div>
        </div>
        <h1 style="color: #111827; font-size: 24px; font-weight: 800; text-align: center; margin-bottom: 8px;">Verify your identity</h1>
        <p style="color: #6b7280; font-size: 16px; text-align: center; margin-bottom: 32px;">Use the following code to complete your verification process. This code is valid for 10 minutes.</p>
        
        <div style="background-color: #f9fafb; border: 1px dashed #d1d5db; border-radius: 16px; padding: 24px; text-align: center; margin-bottom: 32px;">
           <span style="font-family: monospace; font-size: 36px; font-weight: 900; letter-spacing: 8px; color: #00BC7D;">${otp}</span>
        </div>
        
        <p style="color: #9ca3af; font-size: 12px; text-align: center;">If you didn't request this code, you can safely ignore this email.</p>
        <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 32px 0;" />
        <p style="color: #9ca3af; font-size: 10px; text-align: center; text-transform: uppercase; letter-spacing: 1px;">&copy; 2026 Nego AI Ecosystem</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error: any) {
    console.error("Nodemailer Error:", error.message);
    return { success: false, error: error.message };
  }
}
