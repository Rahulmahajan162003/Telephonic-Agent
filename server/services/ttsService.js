const { createClient } = require('@deepgram/sdk');
const dotenv = require('dotenv');
dotenv.config();

const deepgram = createClient(process.env.DEEPGRAM_API_KEY);

/**
 * Synthesizes text to speech using Deepgram Aura.
 * Returns the audio as a Buffer in Mu-law format for Twilio.
 * @param {string} text - The text to synthesize.
 * @returns {Promise<Buffer>} - Mulaw (8000Hz) audio buffer.
 */
async function textToSpeech(text) {
  try {
    const response = await deepgram.speak.request(
      { text },
      {
        model: 'aura-asteria-en', // Female voice
        encoding: 'mulaw',
        sample_rate: 8000,
        container: 'none', // Raw headerless mulaw for Twilio
      }
    );

    const stream = await response.getStream();
    if (!stream) {
      throw new Error('No stream returned from Deepgram.');
    }

    const reader = stream.getReader();
    const chunks = [];
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
    }

    return Buffer.concat(chunks.map(chunk => Buffer.from(chunk)));
  } catch (error) {
    console.error('Error in TTS Service (Deepgram Aura):', error);
    return null;
  }
}

module.exports = { textToSpeech };
