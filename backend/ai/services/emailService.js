const nodemailer = require('nodemailer');
const fs = require('fs').promises;
const path = require('path');

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// Email templates
const templates = {
  welcome: {
    subject: 'Welcome to Jenga Homes!',
    template: 'welcome.html'
  },
  'password-reset': {
    subject: 'Password Reset Request',
    template: 'password-reset.html'
  },
  'property-approved': {
    subject: 'Your Property Has Been Approved!',
    template: 'property-approved.html'
  },
  'property-rejected': {
    subject: 'Property Listing Update',
    template: 'property-rejected.html'
  },
  'new-message': {
    subject: 'New Message on Jenga Homes',
    template: 'new-message.html'
  },
  'subscription-activated': {
    subject: 'Subscription Activated',
    template: 'subscription-activated.html'
  },
  'verification-request': {
    subject: 'Verification Request Received',
    template: 'verification-request.html'
  }
};

/**
 * Load email template
 */
const loadTemplate = async (templateName, data) => {
  try {
    const template = templates[templateName];
    if (!template) {
      throw new Error(`Template ${templateName} not found`);
    }

    let html = await fs.readFile(
      path.join(__dirname, '../templates/emails', template.template),
      'utf-8'
    );

    // Replace template variables
    Object.keys(data).forEach(key => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      html = html.replace(regex, data[key]);
    });

    return html;
  } catch (error) {
    console.error('Error loading template:', error);
    
    // Fallback to simple HTML
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #4F46E5; color: white; padding: 20px; text-align: center; }
            .content { padding: 30px; background: #f9f9f9; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Jenga Homes</h1>
            </div>
            <div class="content">
              ${data.message || 'Thank you for using Jenga Homes!'}
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} Jenga Homes. All rights reserved.</p>
              <p>This email was sent from Jenga Homes notification system.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }
};

/**
 * Send email
 */
const sendEmail = async ({ email, subject, template, data }) => {
  try {
    const html = await loadTemplate(template, data);

    const mailOptions = {
      from: `"Jenga Homes" <${process.env.SMTP_FROM}>`,
      to: email,
      subject: subject || templates[template]?.subject || 'Notification from Jenga Homes',
      html
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};

/**
 * Send bulk emails
 */
const sendBulkEmail = async (emails, subject, template, data) => {
  const results = [];
  
  for (const email of emails) {
    try {
      const result = await sendEmail({
        email,
        subject,
        template,
        data
      });
      results.push({ email, success: true, messageId: result.messageId });
    } catch (error) {
      results.push({ email, success: false, error: error.message });
    }
  }
  
  return results;
};

module.exports = {
  sendEmail,
  sendBulkEmail
};