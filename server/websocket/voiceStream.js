const { createClient, LiveTranscriptionEvents } = require('@deepgram/sdk');
const { getChatResponse } = require('../services/llmService');
const { textToSpeech } = require('../services/ttsService');
const WebSocket = require('ws');

const DEEPGRAM_API_KEY = process.env.DEEPGRAM_API_KEY;

/**
 * Handle Twilio Media Stream WebSocket connections.
 * @param {WebSocket} ws - Twilio's incoming WebSocket connection.
 */
function handleVoiceStream(ws) {
  console.log('New Twilio Voice Stream connection established.');

  const deepgram = createClient(DEEPGRAM_API_KEY);
  const transcriptionConnection = deepgram.listen.live({
    model: 'nova-2',
    language: 'en-US',
    smart_format: true,
    encoding: 'mulaw',
    sample_rate: 8000,
  });

  let streamSid = null;
  let chatHistory = [];

  // 1. Transcription Events
  transcriptionConnection.on(LiveTranscriptionEvents.Open, () => {
    console.log('Connected to Deepgram transcription.');
  });

  transcriptionConnection.on(LiveTranscriptionEvents.Transcript, async (data) => {
    const transcript = data.channel.alternatives[0].transcript;
    if (transcript && data.is_final) {
      console.log('Transcript (Final):', transcript);
      
      // Add user speech to history
      chatHistory.push({ role: 'user', content: transcript });

      // Get AI Response
      const aiResponse = await getChatResponse(chatHistory);
      console.log('AI Response:', aiResponse);
      chatHistory.push({ role: 'assistant', content: aiResponse });

      // Synthesize to Speech (assuming ElevenLabs or similar)
      const audioBuffer = await textToSpeech(aiResponse);
      if (audioBuffer) {
        // Send synthesized audio back to Twilio
        const audioPayload = audioBuffer.toString('base64');
        const mediaMessage = {
          event: 'media',
          streamSid: streamSid,
          media: {
            payload: audioPayload
          }
        };
        ws.send(JSON.stringify(mediaMessage));
      }
    }
  });

  transcriptionConnection.on(LiveTranscriptionEvents.Error, (err) => {
    console.error('Deepgram Error:', err);
  });

  // 2. Incoming messages from Twilio
  ws.on('message', (message) => {
    const msg = JSON.parse(message);

    switch (msg.event) {
      case 'start':
        streamSid = msg.start.streamSid;
        console.log('Started stream with SID:', streamSid);
        break;
      case 'media':
        // Twilio sends mulaw base64 audio
        const audioPayload = Buffer.from(msg.media.payload, 'base64');
        if (transcriptionConnection.getReadyState() === 1) {
          transcriptionConnection.send(audioPayload);
        }
        break;
      case 'stop':
        console.log('Stream stopped.');
        transcriptionConnection.finish();
        break;
      case 'mark':
        // Handle marks if needed for synchronization
        break;
      default:
        // Ignore other events
        break;
    }
  });

  ws.on('close', () => {
    console.log('Twilio WebSocket closed.');
    transcriptionConnection.finish();
  });
}

module.exports = { handleVoiceStream };
