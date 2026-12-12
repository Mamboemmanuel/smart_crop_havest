const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const getChatResponse = async (req, res) => {
    try {
        const { message } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }

        const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

        const prompt = `You are an expert agricultural advisor specializing in farming and various crops. 
        User asks: "${message}"
        
        Provide a concise, helpful, and accurate response suitable for a farmer. 
        If the question is not related to agriculture or farming, politely decline to answer.
        Keep the tone encouraging and practical. Use Markdown formatting for readability.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        res.json({ reply: text });
    } catch (error) {
        console.error('Error in AI Advisory:', error);
        res.status(500).json({ error: 'Failed to generate advice. Please try again later.' });
    }
};

module.exports = { getChatResponse };
