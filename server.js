const express = require('express');
const cors = require('cors');
const Groq = require('groq-sdk');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('./'));

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

// Endpoint для генерации текста с Groq
app.post('/api/generate-text', async (req, res) => {
  try {
    const { prompt } = req.body;
    
    const message = await groq.messages.create({
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      model: 'mixtral-8x7b-32768',
      max_tokens: 1024,
      temperature: 0.7
    });

    res.json({
      success: true,
      text: message.choices[0].message.content
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Endpoint для генерации изображений
app.post('/api/generate-image', async (req, res) => {
  try {
    const { prompt } = req.body;
    
    // Используем Hugging Face API для генерации изображений
    const response = await fetch(
      'https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-dev',
      {
        headers: {
          Authorization: `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
        },
        method: 'POST',
        body: JSON.stringify({ inputs: prompt }),
      }
    );

    if (!response.ok) {
      throw new Error('Failed to generate image. Please add Hugging Face API key to .env');
    }

    const blob = await response.blob();
    const buffer = await blob.arrayBuffer();
    const base64 = Buffer.from(buffer).toString('base64');

    res.json({
      success: true,
      image: `data:image/jpeg;base64,${base64}`
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✨ SMT Server запущен на http://localhost:${PORT}`);
});
