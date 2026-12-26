const nodemailer = require('nodemailer');
require('dotenv').config();

// Create transporter using environment variables
// Only create transporter if email configuration is provided
let transporter = null;
let isEmailConfigured = false;

// Check if email configuration is provided and not using placeholder values
const emailHost = process.env.EMAIL_HOST;
const emailUser = process.env.EMAIL_USER;
const emailPass = process.env.EMAIL_PASS;

if (emailHost && emailUser && emailPass && 
    emailHost !== 'smtp.example.com' && 
    emailUser !== 'your_email@example.com' && 
    emailPass !== 'your_email_password' &&
    emailUser.includes('@') &&
    !emailUser.includes('your_') &&
    !emailPass.includes('your_')) {
  try {
    transporter = nodemailer.createTransport({
      host: emailHost,
      port: process.env.EMAIL_PORT || 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: emailUser,
        pass: emailPass,
      },
    });
    
    // Verify transporter configuration
    transporter.verify((error, success) => {
      if (error) {
        console.error('Email transporter configuration error:', error.message);
        console.log('Email service will be disabled due to configuration error');
        isEmailConfigured = false;
      } else {
        console.log('Email transporter is ready to send messages');
        isEmailConfigured = true;
      }
    });
  } catch (error) {
    console.error('Error creating email transporter:', error.message);
    console.log('Email service will be disabled due to configuration error');
    isEmailConfigured = false;
  }
} else {
  console.log('Email service not configured or using placeholder values - email notifications will be skipped');
  console.log('To enable email functionality:');
  console.log('1. Uncomment and configure EMAIL_HOST, EMAIL_USER, and EMAIL_PASS in your .env file');
  console.log('2. For Gmail, use an App Password instead of your regular password');
  console.log('3. See .env file comments for more information');
}

// Function to send email notifications
const sendEmailNotification = async (to, subject, htmlContent, textContent = '') => {
  try {
    // Check if email service is configured
    if (!isEmailConfigured) {
      console.log('Email service not available - skipping email notification');
      return { success: false, reason: 'Email service not configured' };
    }
    
    // Validate email address
    if (!to || !subject) {
      throw new Error('Recipient email and subject are required');
    }

    // Email options
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@reportify.com',
      to: to,
      subject: subject,
      text: textContent,
      html: htmlContent,
    };

    // Send email
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending email:', error.message);
    return { success: false, error: error.message };
  }
};

// Function to send notification based on notification type
const sendNotificationEmail = async (user, notification) => {
  try {
    // Check if email service is configured
    if (!isEmailConfigured) {
      console.log('Email service not available - skipping notification email');
      return { success: false, reason: 'Email service not configured' };
    }
    
    // Skip if user doesn't have email or email notifications disabled
    if (!user.email) {
      console.log('User has no email address, skipping email notification');
      return { success: false, reason: 'No email address' };
    }

    // Email templates based on notification type
    const emailTemplates = {
      assignment: {
        subject: `New Assignment: ${notification.title}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">New Assignment Posted</h2>
            <p>Hello ${user.name},</p>
            <p>A new assignment has been posted:</p>
            <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 15px 0;">
              <h3 style="margin: 0 0 10px 0;">${notification.title}</h3>
              <p style="margin: 5px 0;">${notification.message}</p>
            </div>
            <p>Please log in to Reportify to view the full details and submit your work.</p>
            <p>Best regards,<br>The Reportify Team</p>
          </div>
        `,
        text: `New Assignment: ${notification.title}

${notification.message}

Please log in to Reportify to view the full details.`
      },
      grade: {
        subject: `Grade Updated: ${notification.title}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Grade Updated</h2>
            <p>Hello ${user.name},</p>
            <p>Your grade has been updated:</p>
            <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 15px 0;">
              <h3 style="margin: 0 0 10px 0;">${notification.title}</h3>
              <p style="margin: 5px 0;">${notification.message}</p>
            </div>
            <p>Please log in to Reportify to view the full details.</p>
            <p>Best regards,<br>The Reportify Team</p>
          </div>
        `,
        text: `Grade Updated: ${notification.title}

${notification.message}

Please log in to Reportify to view the full details.`
      },
      attendance: {
        subject: `Attendance Alert: ${notification.title}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Attendance Alert</h2>
            <p>Hello ${user.name},</p>
            <p>There's an update regarding your attendance:</p>
            <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 15px 0;">
              <h3 style="margin: 0 0 10px 0;">${notification.title}</h3>
              <p style="margin: 5px 0;">${notification.message}</p>
            </div>
            <p>Please log in to Reportify to view the full details.</p>
            <p>Best regards,<br>The Reportify Team</p>
          </div>
        `,
        text: `Attendance Alert: ${notification.title}

${notification.message}

Please log in to Reportify to view the full details.`
      },
      announcement: {
        subject: `New Announcement: ${notification.title}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">New Announcement</h2>
            <p>Hello ${user.name},</p>
            <p>A new announcement has been posted:</p>
            <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 15px 0;">
              <h3 style="margin: 0 0 10px 0;">${notification.title}</h3>
              <p style="margin: 5px 0;">${notification.message}</p>
            </div>
            <p>Please log in to Reportify to view the full details.</p>
            <p>Best regards,<br>The Reportify Team</p>
          </div>
        `,
        text: `New Announcement: ${notification.title}

${notification.message}

Please log in to Reportify to view the full details.`
      },
      message: {
        subject: `New Message: ${notification.title}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">New Message</h2>
            <p>Hello ${user.name},</p>
            <p>You have received a new message:</p>
            <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 15px 0;">
              <h3 style="margin: 0 0 10px 0;">${notification.title}</h3>
              <p style="margin: 5px 0;">${notification.message}</p>
            </div>
            <p>Please log in to Reportify to view the full message.</p>
            <p>Best regards,<br>The Reportify Team</p>
          </div>
        `,
        text: `New Message: ${notification.title}

${notification.message}

Please log in to Reportify to view the full message.`
      },
      other: {
        subject: notification.title,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Notification</h2>
            <p>Hello ${user.name},</p>
            <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 15px 0;">
              <h3 style="margin: 0 0 10px 0;">${notification.title}</h3>
              <p style="margin: 5px 0;">${notification.message}</p>
            </div>
            <p>Please log in to Reportify to view the full details.</p>
            <p>Best regards,<br>The Reportify Team</p>
          </div>
        `,
        text: `${notification.title}

${notification.message}

Please log in to Reportify to view the full details.`
      }
    };

    // Get template based on notification type or use 'other' as default
    const template = emailTemplates[notification.type] || emailTemplates.other;

    // Send email
    const result = await sendEmailNotification(
      user.email,
      template.subject,
      template.html,
      template.text
    );

    return result;
  } catch (error) {
    console.error('Error sending notification email:', error.message);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendEmailNotification,
  sendNotificationEmail,
  transporter,
  isEmailConfigured
};