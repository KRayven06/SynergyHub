
export const getEmailTemplate = (type: 'welcome' | 'verification' | 'reset-password' | 'project-invite' | 'request-accepted' | 'signup-otp', data: any) => {
    const baseStyles = `
        font-family: 'Inter', system-ui, -apple-system, sans-serif;
        line-height: 1.6;
        color: #333;
        max-width: 600px;
        margin: 0 auto;
        padding: 20px;
        background-color: #f8fafc;
    `;

    const containerStyles = `
        background-color: #ffffff;
        border-radius: 16px;
        padding: 40px;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        border: 1px solid #e2e8f0;
    `;

    const headerStyles = `
        text-align: center;
        margin-bottom: 30px;
    `;

    const logoStyles = `
        font-size: 24px;
        font-weight: 800;
        color: #7c3aed;
        text-decoration: none;
        letter-spacing: -0.5px;
    `;

    const buttonStyles = `
        display: inline-block;
        background-color: #7c3aed;
        color: #ffffff;
        text-decoration: none;
        padding: 12px 24px;
        border-radius: 8px;
        font-weight: 600;
        margin-top: 20px;
        margin-bottom: 20px;
    `;

    const footerStyles = `
        text-align: center;
        margin-top: 30px;
        font-size: 12px;
        color: #64748b;
    `;

    let subject = '';
    let content = '';

    switch (type) {
        case 'welcome':
            subject = 'Welcome to SynergyHub!';
            content = `
                <h1 style="font-size: 24px; font-weight: 700; color: #1e293b; margin-bottom: 16px;">Welcome, ${data.name}!</h1>
                <p>We're thrilled to have you on board. SynergyHub is the place where innovators and creators come together to build the future.</p>
                <p>Complete your profile to start matching with projects that align with your skills and passions.</p>
                <div style="text-align: center;">
                    <a href="${process.env.NEXT_PUBLIC_APP_URL}/profile/edit" style="${buttonStyles}">Complete Profile</a>
                </div>
            `;
            break;

        case 'verification':
            subject = 'Verify your email for SynergyHub';
            content = `
                <h1 style="font-size: 24px; font-weight: 700; color: #1e293b; margin-bottom: 16px;">Verify your email</h1>
                <p>Thanks for signing up! Please verify your email address to get full access to SynergyHub.</p>
                <div style="text-align: center;">
                    <a href="${data.url}" style="${buttonStyles}">Verify Email</a>
                </div>
                <p style="font-size: 14px; color: #64748b;">Or copy this link: ${data.url}</p>
            `;
            break;

        case 'signup-otp':
            subject = 'Your SynergyHub Verification Code';
            content = `
                <h1 style="font-size: 24px; font-weight: 700; color: #1e293b; margin-bottom: 16px;">Verify your email address</h1>
                <p>Use the following 6-digit code to complete your sign-up. This code will expire in 5 minutes.</p>
                <div style="text-align: center; margin: 30px 0;">
                    <span style="font-size: 32px; font-weight: 800; letter-spacing: 5px; color: #7c3aed; background: #f3f4f6; padding: 15px 30px; border-radius: 10px;">${data.otp}</span>
                </div>
                <p style="font-size: 14px; color: #64748b;">If you didn't request this code, please ignore this email.</p>
            `;
            break;

        case 'reset-password':
            subject = 'Reset your SynergyHub password';
            if (data.otp) {
                content = `
                    <h1 style="font-size: 24px; font-weight: 700; color: #1e293b; margin-bottom: 16px;">Reset Password Code</h1>
                    <p>Use the following code to reset your password. This code will expire in 10 minutes.</p>
                    <div style="text-align: center; margin: 30px 0;">
                        <span style="font-size: 32px; font-weight: 800; letter-spacing: 5px; color: #7c3aed; background: #f3f4f6; padding: 15px 30px; border-radius: 10px;">${data.otp}</span>
                    </div>
                    <p style="font-size: 14px; color: #64748b;">If you didn't request this, please ignore this email.</p>
                `;
            } else {
                content = `
                    <h1 style="font-size: 24px; font-weight: 700; color: #1e293b; margin-bottom: 16px;">Reset Password</h1>
                    <p>We received a request to reset your password. If this was you, click the button below.</p>
                    <div style="text-align: center;">
                        <a href="${data.url}" style="${buttonStyles}">Reset Password</a>
                    </div>
                    <p style="font-size: 14px; color: #64748b;">This link will expire in 1 hour. If you didn't request this, please ignore this email.</p>
                `;
            }
            break;

        case 'project-invite':
            subject = `Invitation to join ${data.projectName}`;
            content = `
                <h1 style="font-size: 24px; font-weight: 700; color: #1e293b; margin-bottom: 16px;">You're invited!</h1>
                <p><strong>${data.inviterName}</strong> has invited you to join the project <strong>${data.projectName}</strong>.</p>
                <div style="text-align: center;">
                    <a href="${process.env.NEXT_PUBLIC_APP_URL}/projects/${data.projectId}" style="${buttonStyles}">View Project</a>
                </div>
            `;
            break;

        case 'request-accepted':
            subject = `Application Accepted: ${data.projectName}`;
            content = `
                <h1 style="font-size: 24px; font-weight: 700; color: #1e293b; margin-bottom: 16px;">You're in! 🎉</h1>
                <p>Great news! Your application to join <strong>${data.projectName}</strong> has been accepted.</p>
                <p>You can now access the project workspace and start collaborating.</p>
                <div style="text-align: center;">
                    <a href="${process.env.NEXT_PUBLIC_APP_URL}/projects/${data.projectId}" style="${buttonStyles}">Go to Workspace</a>
                </div>
            `;
            break;
    }

    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>${subject}</title>
        </head>
        <body style="margin: 0; padding: 0; background-color: #f8fafc;">
            <div style="${baseStyles}">
                <div style="${headerStyles}">
                    <a href="${process.env.NEXT_PUBLIC_APP_URL}" style="${logoStyles}">SynergyHub</a>
                </div>
                <div style="${containerStyles}">
                    ${content}
                </div>
                <div style="${footerStyles}">
                    <p>&copy; ${new Date().getFullYear()} SynergyHub. All rights reserved.</p>
                    <p>You received this email because you have an account on SynergyHub.</p>
                </div>
            </div>
        </body>
        </html>
    `;

    return { subject, html };
};
