const express = require('express');
const twilio = require('twilio');
const dotenv = require('dotenv');
dotenv.config();

const router = express.Router();
const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

/**
 * Route to trigger an outgoing call to the user.
 * POST /call
 * Body: { phoneNumber: string }
 */
router.post('/call', async (req, res) => {
  const { phoneNumber } = req.body;

  if (!phoneNumber) {
    return res.status(400).json({ error: 'Phone number is required' });
  }

  try {
    const call = await client.calls.create({
      url: `${process.env.NGROK_URL}/outgoing-call`, // Twilio hits this when the call is answered
      to: phoneNumber,
      from: process.env.TWILIO_PHONE_NUMBER,
    });

    console.log('Call initiated:', call.sid);
    res.json({ success: true, callSid: call.sid });
  } catch (error) {
    console.error('Twilio Call Error:', error);
    res.status(500).json({ error: 'Failed to initiate call: ' + error.message });
  }
});

/**
 * Twilio Webhook to provide TwiML for an outgoing call.
 * POST /outgoing-call
 */
router.post('/outgoing-call', (req, res) => {
  const twiml = new twilio.twiml.VoiceResponse();
  
  // Connect the call to a bidirectional WebSocket stream
  const connect = twiml.connect();
  connect.stream({
    url: `wss://${process.env.NGROK_URL.replace(/^https?:\/\//, '')}/media-stream`
  });

  res.type('text/xml');
  res.send(twiml.toString());
});

module.exports = router;
