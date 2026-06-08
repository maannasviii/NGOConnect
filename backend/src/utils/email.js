import nodemailer from 'nodemailer';

const emailUser = process.env.EMAIL_USER;
const emailPass = process.env.EMAIL_PASS;
const emailHost = process.env.EMAIL_HOST || 'smtp.gmail.com';
const emailPort = process.env.EMAIL_PORT ? Number(process.env.EMAIL_PORT) : 587;
const emailSecure = process.env.EMAIL_SECURE === 'true';

if (!emailUser || !emailPass) {
  console.error('Email transporter configuration is incomplete: EMAIL_USER and EMAIL_PASS are required.');
}

const transporter = nodemailer.createTransport({
  host: emailHost,
  port: emailPort,
  secure: emailSecure,
  auth: {
    user: emailUser,
    pass: emailPass,
  },
});

const getSafeErrorMessage = (error) => {
  const errorCode = error?.code || error?.responseCode;
  if (errorCode === 'EAUTH' || errorCode === 535 || /Auth/.test(error?.message || '')) {
    return 'OTP email failed to send. Check email configuration.';
  }
  return 'OTP email failed to send. Check email configuration.';
};

export const sendEmail = async ({ to, subject, text, html }) => {
  if (!emailUser || !emailPass) {
    throw new Error('OTP email failed to send. Check email configuration.');
  }

  const message = {
    from: process.env.EMAIL_FROM || `NGO Connect <${emailUser}>`,
    to,
    subject,
    text,
    html,
  };

  try {
    await transporter.sendMail(message);
  } catch (error) {
    const safeMessage = getSafeErrorMessage(error);
    console.error('Email send failed:', {
      code: error?.code,
      responseCode: error?.responseCode,
      response: error?.response,
    });
    throw new Error(safeMessage);
  }
};
