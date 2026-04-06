# Real-Time AI Voice Calling Agent

A production-ready Voice AI Calling Agent built with Twilio, OpenAI, Deepgram, and ElevenLabs.

## 🚀 Features
- **Real-Time Bidirectional Voice**: Low-latency audio streaming between Twilio and AI.
- **Intelligent Conversations**: Powered by OpenAI GPT-4o-mini.
- **High-Quality TTS**: ElevenLabs for natural, human-like voice synthesis.
- **Fast STT**: Deepgram Nova-2 for near-instant transcription.
- **Premium UI**: Glassmorphic React dashboard.

## 🛠️ Tech Stack
- **Frontend**: React + Tailwind CSS (Vite)
- **Backend**: Node.js + Express
- **Telephony**: Twilio Programmable Voice
- **AI**: OpenAI (LLM), Deepgram (STT), ElevenLabs (TTS)

## 📋 Prerequisites
- [Twilio Account](https://www.twilio.com/) (Account SID, Auth Token, Twilio Number)
- [OpenAI API Key](https://platform.openai.com/)
- [Deepgram API Key](https://console.deepgram.com/)
- [ElevenLabs API Key](https://elevenlabs.io/)
- [ngrok](https://ngrok.com/) (for local testing)

## ⚙️ Setup Instructions

### 1. External Service Configuration
Update the `.env` file in the root directory with your API keys:

```env
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE_NUMBER=your_number

OPENAI_API_KEY=your_openai_key
DEEPGRAM_API_KEY=your_deepgram_key
ELEVENLABS_API_KEY=your_eleven_key

PORT=5000
NGROK_URL=your_ngrok_https_url
```

### 2. Install Dependencies
```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 3. Start ngrok
Twilio needs to reach your local server. Run ngrok on the same port as your backend:
```bash
ngrok http 5000
```
**Copy the HTTPS URL** and paste it into `NGROK_URL` in your `.env` file.

### 4. Run the Application
Start both the backend and frontend:

**Backend:**
```bash
cd server
node server.js
```

**Frontend:**
```bash
cd client
npm run dev
```

## ☎️ Usage
1. Open the frontend URL (usually `http://localhost:5173`).
2. Enter your phone number in E.164 format (e.g., `+1234567890`).
3. Click "Call Now".
4. Answer your phone and start talking to the AI!

## 📜 Example Script
**Product**: AI Resume Builder
- **Intro**: "Hi, I'm an AI assistant calling to tell you about a smart resume builder..."
- **Handling**: Ask about features, pricing, or benefits.
- **Closing**: The AI will offer to send you a demo link.
