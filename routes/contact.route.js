const express = require('express');
const router = express.Router();
const { sendContactMessage } = require('../controller/contact.controller');

router.post('/', sendContactMessage);
module.exports = router;
