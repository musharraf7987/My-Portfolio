import { Resend } from "resend";

/** Resend test mode only allows the account owner email until a domain is verified. */
const TO_EMAIL =
  process.env.CONTACT_TO_EMAIL || "musharrafansari7987@gmail.com";

export async function POST(req: Request) {
  try {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      return Response.json(
        { error: "Missing RESEND_API_KEY" },
        { status: 500 },
      );
    }

    // Lazy init so `next build` does not crash when the key is absent at build time.
    const resend = new Resend(apiKey);

    const body = await req.json();
    const esc = (v: unknown) =>
      String(v ?? "").replace(
        /[&<>"']/g,
        (c) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
          })[c] as string,
      );

    const firstName = esc(body.firstName);
    const lastName = esc(body.lastName);
    const email = esc(body.email);
    const interest = esc(body.interest);
    const message = esc(body.message).split("\n").join("<br>");

    if (!email || !message) {
      return Response.json({ error: "Missing required fields" }, { status: 400 });
    }

    const { data, error } = await resend.emails.send({
      from: "Musharraf Ansari Portfolio <onboarding@resend.dev>",
      to: TO_EMAIL,
      replyTo: String(body.email ?? "").trim() || undefined,
      subject: `Portfolio contact — ${interest || "New message"}`,
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>New Portfolio Contact</title>
          </head>
          <body style="margin: 0; padding: 0; background-color: #f6f9fc; font-family: Arial, sans-serif;">
            <table width="100%" border="0" cellspacing="0" cellpadding="0" bgcolor="#f6f9fc">
              <tr>
                <td style="padding: 40px 0;">
                  <table width="600" border="0" cellspacing="0" cellpadding="0" bgcolor="#ffffff" align="center" style="border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <tr>
                      <td style="padding: 40px 30px; background-color: #1a1a1a; border-radius: 10px 10px 0 0;">
                        <h1 style="color: #ffffff; margin: 0; font-size: 24px;">New Portfolio Interaction</h1>
                        <p style="color: #9ca3af; margin: 10px 0 0 0; font-size: 16px;">Someone is interested in your work!</p>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding: 40px 30px;">
                        <h2 style="color: #1a1a1a; margin: 0 0 20px 0; font-size: 20px;">Contact Details</h2>
                        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f8fafc; border-radius: 8px; margin-bottom: 20px;">
                          <tr>
                            <td style="padding: 20px;">
                              <p style="margin: 0 0 10px 0;"><strong style="color: #4b5563;">Name:</strong> <span style="color: #1a1a1a;">${firstName} ${lastName}</span></p>
                              <p style="margin: 0 0 10px 0;"><strong style="color: #4b5563;">Email:</strong> <span style="color: #1a1a1a;">${email}</span></p>
                              <p style="margin: 0;"><strong style="color: #4b5563;">Interest:</strong> <span style="color: #1a1a1a; background-color: #e5e7eb; padding: 4px 10px; border-radius: 15px; font-size: 14px;">${interest}</span></p>
                            </td>
                          </tr>
                        </table>
                        <h2 style="color: #1a1a1a; margin: 30px 0 20px 0; font-size: 20px;">Message</h2>
                        <div style="background-color: #f8fafc; border-radius: 8px; padding: 20px;">
                          <p style="margin: 0; color: #1a1a1a; line-height: 1.6;">${message}</p>
                        </div>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding: 30px; background-color: #f8fafc; border-radius: 0 0 10px 10px; border-top: 1px solid #e5e7eb;">
                        <p style="margin: 0; color: #6b7280; font-size: 14px; text-align: center;">
                          This message was sent from your portfolio contact form.<br>
                          © ${new Date().getFullYear()} Musharraf Ansari Portfolio
                        </p>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </body>
        </html>
      `,
    });

    if (error) {
      console.error("Resend error:", error);
      const status =
        "statusCode" in error && typeof (error as { statusCode?: unknown }).statusCode === "number"
          ? (error as { statusCode: number }).statusCode
          : 502;
      return Response.json({ error: error.message || error }, { status });
    }

    return Response.json({ success: true, data });
  } catch (error) {
    console.error("Contact API error:", error);
    return Response.json({ error: "Error sending email" }, { status: 500 });
  }
}
