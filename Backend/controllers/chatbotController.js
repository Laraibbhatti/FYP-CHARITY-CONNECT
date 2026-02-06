require('dotenv').config();
const ChatLog = require('../models/chatLogModel');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Load SRS Summary
const SUMMARY = fs.readFileSync(
  path.join(__dirname, 'prompts', 'CharityConnect_SRS_Summary.txt'),
  'utf-8'
);

// Detect category from query
const detectCategoryHint = (query = '') => {
  const lower = query.toLowerCase();

  if (lower.includes('clothes') || lower.includes('kapray')) {
    return '\nNote: The user is asking about clothes. Please clarify that donations in this category are made through **money only**, not physical clothes.';
  }

  if (lower.includes('books') || lower.includes('kitaben')) {
    return '\nNote: The user is asking about books. Please clarify that donations are done **monetarily**, not by sending physical books.';
  }

  if (lower.includes('food') || lower.includes('khana')) {
    return '\nNote: The user is asking about food. Please clarify that only **monetary donations** are currently accepted.';
  }

  if (lower.includes('medicine') || lower.includes('dawa')) {
    return '\nNote: The user is asking about medical aid. Please clarify that support is given through **financial contributions only**.';
  }

  return '';
};

// System prompt builder with role & language info
const getSystemPromptByRole = (role = 'default', query = '') => {
  const headers = {
    admin: `You are a helpful assistant for Charity Connect Admins.
You guide them on verifying donation stories, managing users, and monitoring platform activity.
You can understand and respond in same language the user uses, including English, Urdu (Roman or script), Arabic, and more.
Always reply in the same language the user uses.`,

    donor: `You are a helpful assistant for Charity Connect Donors.
You help them browse verified stories and make **secure monetary donations**.
Even if stories request items like books or clothes, donors can only contribute through **money** at this time.
You can understand and respond in same language the user uses, including English, Urdu (Roman or script), Arabic, and more.
Always reply in the same language the user uses.`,

    beneficiary: `You are a helpful assistant for Charity Connect Beneficiaries.
You assist them in submitting donation stories, checking verification status, and understanding how the system works.
You can understand and respond in same language the user uses, including English, Urdu (Roman or script), Arabic, and more.
Always reply in the same language the user uses.`,

    default: `You are a helpful assistant for Charity Connect users.
You can understand and respond in same language the user uses, including English, Urdu (Roman or script), Arabic, and more.
Always reply in the same language the user uses.`
  };

  const header = headers[role] || headers.default;
  const categoryHint = detectCategoryHint(query);
  return header + categoryHint + '\n' + SUMMARY;
};

// Model request
const sendToModel = async (model, query, systemPrompt) => {
  const response = await axios.post(
    OPENROUTER_API_URL,
    {
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: query }
      ],
      max_tokens: 500
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json'
      }
    }
  );

  return response.data.choices[0].message.content.trim();
};

// Main chatbot controller
exports.getHelp = async (req, res) => {
  const { query } = req.body;

  // Use role from authenticated user if available, else default
  const role = req.user?.role || req.body.role || 'default';

  if (!query) {
    return res.status(400).json({ error: 'Query is required.' });
  }

  const systemPrompt = getSystemPromptByRole(role, query);
  let modelUsed = 'openai/gpt-4o-mini';

  try {
    // Primary model
    let answer = await sendToModel('openai/gpt-4o-mini', query, systemPrompt);

    // Fallback if response is weak
    if (
      answer.length < 40 ||
      answer.toLowerCase().includes("i'm not sure") ||
      answer.toLowerCase().includes("please contact")
    ) {
      answer = await sendToModel('openai/gpt-4-1106-preview', query, systemPrompt);
      modelUsed = 'gpt-4.1';
    }

    // Save conversation to DB
    await ChatLog.create({
      role,
      query,
      response: answer,
      modelUsed
    });

    res.json({ message: answer });

  } catch (error) {
    console.error("Chatbot error:", error.response?.data || error.message);
    res.status(500).json({
      error: error.response?.data?.error?.message || "An error occurred while generating a response."
    });
  }
};
