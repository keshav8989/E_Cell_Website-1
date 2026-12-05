
import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import path from "path";
import fs from "fs";

export async function POST(req: NextRequest) {
  let sentCount = 0;

  try {
    const companiesEmailList = require("@/lib/output.json");

    console.log("Email API started");
    console.log("Total companies:", companiesEmailList.length);

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
    });

    await transporter.verify();
    console.log("Gmail connection successful");

    const brochure1Path = path.join(
      process.cwd(),
      "public",
      "E-Summit'27 Brochure (2)_compressed.pdf"
    );

    const brochure2Path = path.join(
      process.cwd(),
      "public",
      "E-Summit Sponsorship Brochure'27 (1)_compressed.pdf"
    );

    const brochure1Buffer = fs.readFileSync(brochure1Path);
    const brochure2Buffer = fs.readFileSync(brochure2Path);

    console.log(
      "Brochure 1 size:",
      (brochure1Buffer.length / (1024 * 1024)).toFixed(2),
      "MB"
    );

    console.log(
      "Brochure 2 size:",
      (brochure2Buffer.length / (1024 * 1024)).toFixed(2),
      "MB"
    );

    if (companiesEmailList.length === 0) {
      throw new Error("Company email list is empty");
    }

    for (const companiesData of companiesEmailList) {

      const template = `<!DOCTYPE html>
<html>
<head>
    <title>E-Summit '27 Partnership Invitation</title>
</head>
<body style="font-family: Arial, sans-serif; font-size: 14px; line-height: 1.6; color: #222222;">

<p>Dear ${companiesData.companyName} Team,</p>

<p>Greetings from the Entrepreneurship Cell, IIT Ropar!</p>

<p>
We would love to explore a  partnership with 
${companiesData.companyName} for <strong>E-Summit’27</strong>, 
our flagship entrepreneurial summit, scheduled from 
<strong>23–24 January 2027</strong> at IIT Ropar.
</p>

<p>
E-Summit’27 brings together students, startups, investors, 
and industry professionals to promote innovation, 
entrepreneurship, and student-driven initiatives.
</p>

<p><strong>Key highlights of the summit:</strong></p>

<ul>
    <li style="margin-bottom: 10px;">
        <strong>50K+</strong> footfall and participants
    </li>

    <li style="margin-bottom: 10px;">
        <strong>2M+</strong> social media reach
    </li>

    <li style="margin-bottom: 10px;">
        Participation from <strong>300+</strong> colleges
    </li>

    <li style="margin-bottom: 10px;">
        <strong>15+</strong> events and 
        <strong>6+</strong> dedicated zones
    </li>

    <li style="margin-bottom: 10px;">
        Approximately <strong>₹3 crore</strong> in investment 
        activity facilitated through the previous edition’s 
        Investors Arena
    </li>

    <li style="margin-bottom: 10px;">
        <strong>₹20 crore</strong> in investment commitments 
        associated with E-Summit’27
    </li>
</ul>



<p>
Furthermore, E-Summit’27 offers ${companiesData.companyName} 
an opportunity to strengthen its brand presence within the 
entrepreneurial and startup ecosystem. Through digital 
promotions, on-ground branding, networking sessions, and 
direct engagement with founders and student innovators, 
we aim to create meaningful visibility and lasting 
connections with the entrepreneurial community.
</p>

<p>
We would be delighted to discuss suitable investment, 
sponsorship, and strategic collaboration opportunities.
</p>

<p>
Please find the event and sponsorship brochures attached 
for your reference.
</p>

<p>
Regards,<br>
<strong>E-Summit Team</strong><br>
Entrepreneurship Cell, IIT Ropar
</p>

<p>
Lakshya Sachdeva | 
<a href="tel:+919871980946">+91 9871980946</a><br>

Rajat | 
<a href="tel:+918078655278">+91 8078655278</a><br>

Vineet Kumar | 
<a href="tel:+919999695069">+91 9999695069</a>
</p>

</body>
</html>`;

      console.log("-----------------------------------");
      console.log("Sending email to:", companiesData.companyName);
      console.log("Recipients:", companiesData.emailList);

      const info = await transporter.sendMail({
        from: `"E-Cell IIT Ropar" <${process.env.GMAIL_USER}>`,

        bcc: companiesData.emailList,

        subject: "Invitation for Collaboration | E-Summit ’27, IIT Ropar",

        html: template,

        attachments: [
          {
            filename: "E-Summit'27 Brochure.pdf",
            content: brochure1Buffer,
            contentType: "application/pdf",
          },
          {
            filename: "Sponsorship Brochure.pdf",
            content: brochure2Buffer,
            contentType: "application/pdf",
          },
        ],
      });

      sentCount++;

      console.log("Hello - Email accepted successfully");
      console.log("Company:", companiesData.companyName);
      console.log("Message ID:", info.messageId);
      console.log("Accepted:", info.accepted);
      console.log("Rejected:", info.rejected);
      console.log("SMTP Response:", info.response);

      console.log(
        `Progress: ${sentCount}/${companiesEmailList.length}`
      );

      if (info.rejected.length > 0) {
        throw new Error(
          `Some recipients were rejected for ${companiesData.companyName}`
        );
      }
    }

    console.log("-----------------------------------");
    console.log("All emails processed successfully");
    console.log("Total company emails sent:", sentCount);

    return NextResponse.json(
      {
        success: true,
        message: "Emails sent successfully",
        sentCount: sentCount,
        totalCompanies: companiesEmailList.length,
      },
      { status: 200 }
    );

  } catch (error: any) {

    console.error("EMAIL SENDING ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: error.message,
        sentCount: sentCount,
      },
      { status: 500 }
    );
  }
}
