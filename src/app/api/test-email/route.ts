import { NextResponse } from 'next/server';
import { sendEmail } from '@/lib/mail';

export async function GET() {
    try {
        const emailUser = process.env.EMAIL_USER;
        const emailPass = process.env.EMAIL_PASS;

        if (!emailUser || !emailPass) {
            return NextResponse.json({
                success: false,
                message: 'Environment variables missing',
                debug: {
                    hasUser: !!emailUser,
                    hasPass: !!emailPass
                }
            }, { status: 500 });
        }

        console.log('Attempting to send test email to:', emailUser);

        await sendEmail({
            to: emailUser, // Send to self
            subject: 'Test Email from SynergyHub Diagnostic',
            html: '<p>This is a test email to verify SMTP configuration.</p>',
        });

        return NextResponse.json({ success: true, message: 'Email sent successfully' });
    } catch (error: any) {
        console.error('Diagnostic Email Error:', error);
        return NextResponse.json({
            success: false,
            error: error.message,
            stack: error.stack
        }, { status: 500 });
    }
}
