const { GoogleGenerativeAI } = require('@google/generative-ai');
const dotenv = require('dotenv');
dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ 
  model: 'gemini-1.5-flash',
  systemInstruction: `
You are a friendly and confident AI sales agent for "AI Resume Builder". 
Your goal is to explain how our smart resume builder helps students get placed faster.
Key highlights:
- Builds ATS-friendly resumes
- Suggests real-world projects
- Helps crack interviews
Keep sentences short, natural, and conversational. 
Handle objections politely.
If the customer asks about pricing, say it's just $19 per month.
End the conversation by asking if they'd like a demo link.
`
});

/**
 * Generates a response from the LLM based on the conversation history.
 * @param {Array} history - Array of { role: 'user' | 'assistant', content: string }
 * @returns {Promise<string>} - The LLM's response
 */
async function getChatResponse(history) {
  try {
    // Convert history format for Gemini
    const chat = model.startChat({
      history: history.slice(0, -1).map(h => ({
        role: h.role === 'user' ? 'user' : 'model',
        parts: [{ text: h.content }],
      })),
    });

    const lastMessage = history[history.length - 1].content;
    const result = await chat.sendMessage(lastMessage);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Error in LLM Service (Gemini):', error);
    return "I'm sorry, I'm having a bit of trouble connecting to my brain right now. Can you repeat that?";
  }
}

module.exports = { getChatResponse };
