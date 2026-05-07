require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.post('/api/contact', async (req, res) => {
  const { name, company, email, fabric, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email and message are required.' });
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: `"LK Innovation Website" <${process.env.GMAIL_USER}>`,
      to: 'mtlakshmikumar@gmail.com',
      replyTo: email,
      subject: `New Enquiry from ${name}${company ? ' — ' + company : ''}`,
      html: `
        <div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;color:#2C2420;">
          <div style="background:#1A1F3A;padding:32px 40px;">
            <h1 style="color:#D4AF6A;font-size:28px;margin:0;letter-spacing:-0.5px;">LK Innovation</h1>
            <p style="color:rgba(255,255,255,0.5);font-size:12px;letter-spacing:3px;text-transform:uppercase;margin:6px 0 0;">New Website Enquiry</p>
          </div>
          <div style="padding:40px;background:#FDFAF5;border:1px solid #EDE4D3;">
            <table style="width:100%;border-collapse:collapse;">
              <tr><td style="padding:12px 0;border-bottom:1px solid #EDE4D3;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#B5924C;width:120px;">Name</td><td style="padding:12px 0;border-bottom:1px solid #EDE4D3;">${name}</td></tr>
              ${company ? `<tr><td style="padding:12px 0;border-bottom:1px solid #EDE4D3;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#B5924C;">Company</td><td style="padding:12px 0;border-bottom:1px solid #EDE4D3;">${company}</td></tr>` : ''}
              <tr><td style="padding:12px 0;border-bottom:1px solid #EDE4D3;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#B5924C;">Email</td><td style="padding:12px 0;border-bottom:1px solid #EDE4D3;"><a href="mailto:${email}" style="color:#1A1F3A;">${email}</a></td></tr>
              ${fabric ? `<tr><td style="padding:12px 0;border-bottom:1px solid #EDE4D3;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#B5924C;">Fabric</td><td style="padding:12px 0;border-bottom:1px solid #EDE4D3;">${fabric}</td></tr>` : ''}
            </table>
            <div style="margin-top:28px;">
              <p style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#B5924C;margin-bottom:12px;">Message</p>
              <p style="line-height:1.8;color:#2C2420;margin:0;">${message.replace(/\n/g, '<br>')}</p>
            </div>
          </div>
          <div style="background:#1A1F3A;padding:20px 40px;text-align:center;">
            <p style="color:rgba(255,255,255,0.3);font-size:11px;margin:0;">lkinnovation.com · Bangalore, India</p>
          </div>
        </div>
      `,
    });

    res.json({ success: true, message: 'Enquiry sent successfully.' });
  } catch (err) {
    console.error('Mail error:', err.message);
    res.status(500).json({ error: 'Failed to send email. Please contact us directly.' });
  }
});

// Serve index.html for all other routes (SPA fallback)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n✦ LK Innovation server running at http://localhost:${PORT}\n`);
});
