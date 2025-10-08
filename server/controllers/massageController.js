import axios from "axios"
import openai from '../config/openai.js'

import Chat from "../models/Chat.js"
import User from "../models/User.js"
import imagekit from "../config/imagekit.js"
import FormData from 'form-data';

//Text based AI chat message controller
export const textMessageController = async (req, res) => {
    try {
        const userId = req.user._id
        if (req.user.credits < 1) {
            return res.json({ success: false, message: "You don't have enough credit to use this feature" })
        }
        const { chatId, prompt } = req.body

        const chat = await Chat.findOne({ userId, _id: chatId })
        chat.messages.push({
            role: "user", content: prompt, timeStamp: Date.now(),
            isImage: false
        })

        const { choices } = await openai.chat.completions.create({
            model: "gemini-2.0-flash",
            messages: [
                {
                    role: "user",
                    content: prompt,
                },
            ],
        });

        const reply = { ...choices[0].message, timeStamp: Date.now(), isImage: false }

        res.json({ success: true, reply })

        chat.messages.push(reply)
        await chat.save()

        await User.updateOne({ _id: userId }, { $inc: { credits: -1 } })


    } catch (error) {
        res.status(400).json({ success: false, message: error.message })
    }
}


//API controller for image geneartion

/*
export const imageMessageController = async (req, res) => {
    try {
        const userId = req.user._id;

        if (req.user.credits < 2) {
            return res.json({ success: false, message: "You don't have enough credit to use this " })
        }
        const { prompt, chatId, isPublished } = req.body
        //find chat
        const chat = await Chat.findOne({ userId, _id: chatId })

        //push user message
        chat.messages.push({
            role: "user", content: prompt, timeStamp: Date.now(),
            isImage: false
        })

        //encode the fromt
        const encodedPrompt = encodeURIComponent(prompt)

        //Image kit  
        const generatedImageUrl = `${process.env.IMAGEKIT_API_ENDPOINT}/ik-genimg-prompt-${encodedPrompt}/quickgpt/${Date.now()}.png?tr=w-800,h-800`

        const aiImageResponse = await axios.get(generatedImageUrl, { responseType: "arraybuffer" })

        //convert to base64
        const base64Image = `data:image/png;base64,${Buffer.from(aiImageResponse.data, "binary").toString('base64')}`

        // upload to imagekit midea library
        const uploadResponse = await imagekit.upload({
            file: base64Image,
            fileName: `${Date.now()}.png`,
            folder: "quickgpt"
        })

        const reply = { role: 'assistant', content: uploadResponse.url, timeStamp: Date.now(), isImage: true, isPublished }
        res.json({ success: true, reply })

        chat.messages.push(reply)
        await chat.save()
        await User.updateOne({ _id: userId }, { $inc: { credits: -2 } })


    }catch(error){
        res.status(400).json({ success: false, message: error.message })
    }
}
*/


export const imageMessageController = async (req, res) => {
    try {
        const userId = req.user._id;

        if (req.user.credits < 2) {
            return res.json({ 
                success: false, 
                message: "You don't have enough credit to use this" 
            });
        }
        
        const { prompt, chatId, isPublished } = req.body;
        
        // Validate prompt
        if (!prompt || prompt.trim().length === 0) {
            return res.status(400).json({ 
                success: false, 
                message: "Prompt is required" 
            });
        }

        // Validate prompt length (max 1000 chars)
        if (prompt.length > 1000) {
            return res.status(400).json({ 
                success: false, 
                message: "Prompt is too long. Maximum 1000 characters allowed." 
            });
        }
        
        // Find chat
        const chat = await Chat.findOne({ userId, _id: chatId });
        if (!chat) {
            return res.status(404).json({ 
                success: false, 
                message: "Chat not found" 
            });
        }

        // Push user message
        chat.messages.push({
            role: "user", 
            content: prompt, 
            timeStamp: Date.now(),
            isImage: false
        });

        console.log('🎨 Generating PREMIUM quality image with Clipdrop...');
        console.log('📝 Prompt:', prompt);

        // Create form data for Clipdrop API
        const form = new FormData();
        form.append('prompt', prompt);

        // Clipdrop Text-to-Image API
        const response = await axios.post(
            'https://clipdrop-api.co/text-to-image/v1',
            form,
            {
                headers: {
                    'x-api-key': process.env.CLIPDROP_API_KEY,
                    ...form.getHeaders()
                },
                responseType: 'arraybuffer',
                timeout: 120000 // 2 minutes
            }
        );

        console.log('✅ Image generated successfully!');
        console.log('📊 Credits remaining:', response.headers['x-remaining-credits']);
        console.log('💳 Credits consumed:', response.headers['x-credits-consumed']);

        // Convert to base64
        const base64Image = `data:image/png;base64,${Buffer.from(response.data).toString('base64')}`;

        console.log('📤 Uploading to ImageKit...');

        // Upload to ImageKit
        const uploadResponse = await imagekit.upload({
            file: base64Image,
            fileName: `clipdrop_${Date.now()}.png`,
            folder: "quickgpt",
            tags: ['ai-generated', 'clipdrop', userId.toString()],
            useUniqueFileName: true
        });

        console.log('✅ Uploaded to ImageKit:', uploadResponse.url);

        const reply = { 
            role: 'assistant', 
            content: uploadResponse.url, 
            timeStamp: Date.now(), 
            isImage: true, 
            isPublished: isPublished || false
        };
        
        // Send response immediately
        res.json({ success: true, reply });

        // Save to database
        chat.messages.push(reply);
        await Promise.all([
            chat.save(),
            User.updateOne({ _id: userId }, { $inc: { credits: -2 } })
        ]);

        console.log('💾 Saved to database. User credits deducted.');

    } catch(error) {
        console.error('❌ Image generation error:', error.message);
        
        // Log detailed error
        if (error.response) {
            console.error('Status:', error.response.status);
            
            // Try to parse error
            try {
                const errorText = Buffer.from(error.response.data).toString('utf-8');
                console.error('Error details:', errorText);
            } catch (e) {
                console.error('Raw error:', error.response.data);
            }
        }
        
        // Handle specific errors
        if (error.response?.status === 401) {
            return res.status(500).json({ 
                success: false, 
                message: "Invalid Clipdrop API key. Check your .env file" 
            });
        }

        if (error.response?.status === 402) {
            return res.status(402).json({ 
                success: false, 
                message: "No credits remaining. Get more at clipdrop.co/pricing" 
            });
        }

        if (error.response?.status === 403) {
            return res.status(403).json({ 
                success: false, 
                message: "API key revoked or invalid" 
            });
        }

        if (error.response?.status === 429) {
            return res.status(429).json({ 
                success: false, 
                message: "Rate limit exceeded. Max 60 requests per minute." 
            });
        }

        if (error.response?.status === 400) {
            return res.status(400).json({ 
                success: false, 
                message: "Invalid request. Check prompt length and format." 
            });
        }
        
        // Generic error
        res.status(500).json({ 
            success: false, 
            message: error.message || "Failed to generate image" 
        });
    }
};