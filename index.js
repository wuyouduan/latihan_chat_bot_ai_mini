import 'dotenv/config';
import express from 'express';
import multer from 'multer';

import { GoogleGenAI } from '@google/genai';


const app = express();

const upload = multer();

const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_API_KEY,
});

const GEMINI_MODEL = 'gemini-2.5-flash';

app.use(express.json());

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server ready on http://localhost:${PORT}`);
});


app.post('/generate-text', async (req, res) => {
    const { prompt } = req.body || {};
    
    if (!prompt) {
        return res.status(400).json({ message: 'prompt is required' });
    }

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: [
                {
                    role: 'user',
                    parts: [
                        { text: prompt },
                    ],
                },
            ],
        });
        const generatedText = response.candidates[0].content.parts[0].text;
        res.status(200).json({ result: generatedText });
    } catch (e) {
        console.log(e);
        res.status(500).json({ message: e.message });
    }
    
});

app.post('/generate-from-image', upload.single('image'), async (req, res) => {
    const { prompt } = req.body || {};
    const base64Image = req.file.buffer.toString('base64') || null;
    
    if (!prompt) {
        return res.status(400).json({ message: 'prompt is required' });
    }
    
    if (!base64Image) {
        return res.status(400).json({ message: 'image is required' });
    }

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents:[
                { text: prompt, type: 'text' },
                { inlineData: {mimeType: req.file.mimetype, data: base64Image}, type: 'image' }
            ],
        });
        res.status(200).json({ result: response.text });
    } catch (e) {
        console.log(e);
        res.status(500).json({ message: e.message });
    }
    
});

app.post('/generate-from-document', upload.single('document'), async (req, res) => {
    const { prompt } = req.body || {};
    const base64Document = req.file.buffer.toString('base64') || null;
    
    if (!base64Document) {
        return res.status(400).json({ message: 'document is required' });
    }

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents:[
                { text: prompt ?? "tolong buat ringkasan from dokumen ini", type: 'text' },
                { inlineData: {mimeType: req.file.mimetype, data: base64Document}}
            ],
        });
        res.status(200).json({ result: response.text });
    } catch (e) {
        console.log(e);
        res.status(500).json({ message: e.message });
    }
    
});

app.post('/generate-from-audio', upload.single('audio'), async (req, res) => {
    const { prompt } = req.body || {};
    const base64Audio = req.file.buffer.toString('base64') || null;
    
    if (!base64Audio) {
        return res.status(400).json({ message: 'audio is required' });
    }

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents:[
                { text: prompt ?? "buatkan transcrip dari rekaman ini dalam bahasa indonesia", type: 'text' },
                { inlineData: {mimeType: req.file.mimetype, data: base64Audio}}
            ],
        });
        res.status(200).json({ result: response.text });
    } catch (e) {
        console.log(e);
        res.status(500).json({ message: e.message });
    }
    
});

app.use(express.static('public'));

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body || {};
    
    console.log(conversation);
    try{
        if (!Array.isArray(conversation)) throw new Error('message must be an array');

        const contents = conversation.map(({role, text}) => ({
           role,
           parts: [{ text }] 
        }));

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {
                temperature: 0.9,
                systemInstruction: "jawaban harus dalam bahasa indonesia."
            }
        });
        res.status(200).json({ result: response.text });

    } catch (e) {
        console.log(e);
        res.status(500).json({ message: e.message });
    }
});