const { asyncHandler } = require('../utils/asyncHandler');
const { ApiResponse } = require('../utils/ApiResponse');
const { ApiError } = require('../utils/ApiError');
const resend = require('../utils/resend');
const { HTTP_STATUS } = require('../constants');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const sendContactMessage = asyncHandler(async (req, res) => {
    const { name, email, message } = req.body;

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
        throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Name, email and message are required');
    }
    if (!EMAIL_RE.test(email)) {
        throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid email address');
    }

    const to = process.env.CONTACT_TO_EMAIL;

    await resend.emails.send({
        to,
        replyTo: email,
        template: {
            id: 'portfolio-contact-notification',
            variables: { SENDER_NAME: name, SENDER_EMAIL: email, MESSAGE_BODY: message },
        },
    });

    await resend.emails.send({
        to: email,
        template: {
            id: 'portfolio-contact-confirmation',
            variables: { FIRST_NAME: name.split(' ')[0], MESSAGE_BODY: message },
        },
    });

    res.status(HTTP_STATUS.OK).json(
        new ApiResponse(HTTP_STATUS.OK, null, 'Message sent successfully')
    );
});

module.exports = { sendContactMessage };
