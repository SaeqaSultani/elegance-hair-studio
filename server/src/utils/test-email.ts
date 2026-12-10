import "dotenv/config";
import { transporter } from "../config/mailer.js";

async function testEmail() {
  try {
    await transporter.verify();
    console.log("SMTP connection successful!");

    const result = await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to: process.env.SMTP_USER,
      subject: "Elegance Hair Studio - SMTP Test",
      text: "Your email notification system is working.",
      html: `
        <h2>Elegance Hair Studio</h2>
        <p>Congratulations!</p>
        <p>Your SMTP email notification system is working successfully.</p>
      `,
    });

    console.log("Email sent successfully:", result.messageId);
  } catch (error) {
    console.error("Email test failed:", error);
  }
}

testEmail();