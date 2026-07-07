import nodemailer from 'nodemailer';
import { getEmailTemplate } from './email-templates';

// Configure transport options based on environment
const transportOptions = {
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
};

// Create reusable transporter object using the default SMTP transport
const transporter = nodemailer.createTransport(transportOptions);

// Verify connection configuration (log in dev, silent in prod unless error)
if (process.env.NODE_ENV !== 'production') {
    transporter.verify(function (error: Error | null, uniqueUserId: any) {
        if (error) {
            console.warn('⚠️ SMTP Connection Error:', error.message);
            console.warn('   - Ensure EMAIL_USER and EMAIL_PASS are set in .env.local');
        } else {
            console.log('✅ SMTP Server is ready to take our messages');
        }
    });
}

interface SendEmailOptions {
    to: string;
    type?: 'welcome' | 'verification' | 'reset-password' | 'project-invite' | 'request-accepted' | 'signup-otp' | 'custom';
    subject?: string; // Optional if type is provided
    data?: any;       // Data for templates
    html?: string;    // Custom HTML override
}

/**
 * Send an email using Nodemailer
 */
export const sendEmail = async ({ to, type = 'custom', subject: customSubject, data, html: customHtml }: SendEmailOptions) => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.warn('❌ Email skipped: Missing EMAIL_USER or EMAIL_PASS variables.');
        return;
    }

    try {
        let subject = customSubject;
        let html = customHtml;

        // Use template if type is provided and not custom
        if (type !== 'custom') {
            const template = getEmailTemplate(type as any, data);
            subject = template.subject;
            html = template.html;
        }

        if (!subject || !html) {
            throw new Error('Email must have a subject and content (HTML).');
        }

        const info = await transporter.sendMail({
            from: `"SynergyHub" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            html,
        });

        console.log(`📧 Email sent: ${info.messageId}`);
        return info;
    } catch (error) {
        console.error('❌ Error sending email:', error);
        // Don't result in API failure, just log it. (Async/Fire-and-forget pattern)
    }
};
