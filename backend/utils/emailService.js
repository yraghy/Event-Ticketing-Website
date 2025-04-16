import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    service: "gmail", // email service (e.g., Gmail, Outlook, etc.)
    auth: {
        user: process.env.EMAIL_USER, // email address
        pass: process.env.EMAIL_PASS, // email password or app-specific password
    },
});

export const sendEmail = async (to, subject, text) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to,
            subject,
            text,
        };

        await transporter.sendMail(mailOptions);
        console.log("Email sent successfully");
    } catch (error) {
        console.error("Error sending email:", error.message);
        throw new Error("Failed to send email");
    }
};