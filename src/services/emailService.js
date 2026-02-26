const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: Number(process.env.MAIL_PORT),
  secure: false, // STARTTLS
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS
  }
});

//Проверка соединения при старте
transporter.verify((err) => {
  if (err) {
    console.error('MAILTRAP ERROR:', err.message);
  } else {
    console.log('MAILTRAP READY');
  }
});

exports.sendAlertEmail = async ({ to, subject, text }) => {
  return transporter.sendMail({
    from: '"Building System" <alerts@system.com>',
    to,
    subject,
    text
  });
};


setTimeout(() => {
  transporter.sendMail({
    from: '"Test" <test@test.com>',
    to: 'alerts@test.com',
    subject: 'MAILTRAP DIRECT TEST',
    text: 'If you see this, SMTP works'
  })
  .then(() => console.log('📨 Test mail sent'))
  .catch(err => console.error('❌ Test mail error:', err));
}, 3000);