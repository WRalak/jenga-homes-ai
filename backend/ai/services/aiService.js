const OpenAI = require('openai');
const Property = require('../models/Property');

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/**
 * Translate text between English and Swahili
 */
const translateContent = async (text, targetLanguage) => {
  try {
    const prompt = `Translate the following real estate content to ${targetLanguage === 'sw' ? 'Swahili' : 'English'} while maintaining professional tone and real estate terminology:\n\n${text}`;
    
    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: "You are a professional real estate translator specializing in English and Swahili."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 1000
    });
    
    return response.choices[0].message.content;
  } catch (error) {
    console.error('Translation error:', error);
    throw new Error('Translation failed');
  }
};

/**
 * Detect potential fraud in property listings
 */
const detectFraud = async (listingData) => {
  try {
    const prompt = `Analyze this property listing for potential fraud indicators. Return a fraud score from 0-100 and brief explanation:

    Title: ${listingData.title}
    Description: ${listingData.description}
    Price: ${listingData.price}
    Location: ${listingData.location}
    Contact: ${listingData.phone || listingData.email}

    Consider:
    1. Price too good to be true for location
    2. Vague or suspicious description
    3. Contact information anomalies
    4. Language patterns common in scams

    Return JSON format: {fraudScore: number, explanation: string, redFlags: array}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: "You are a fraud detection specialist for real estate listings."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.1,
      max_tokens: 500
    });

    const result = JSON.parse(response.choices[0].message.content);
    return result.fraudScore;
  } catch (error) {
    console.error('Fraud detection error:', error);
    return 0; // Return neutral score on error
  }
};

/**
 * Optimize property description for better engagement
 */
const optimizeContent = async (title, description, type, category, location) => {
  try {
    const prompt = `Optimize this property listing for maximum engagement and conversion. Make it more appealing while staying truthful:

    Current Title: ${title}
    Current Description: ${description}
    Type: ${type}
    Category: ${category}
    Location: ${location}

    Provide:
    1. Optimized title
    2. Optimized description (3 paragraphs)
    3. Key selling points
    4. SEO keywords
    5. Call to action

    Return JSON format: {title: string, description: string, keyPoints: array, keywords: array, cta: string}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: "You are a professional real estate copywriter specializing in creating compelling property listings."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1000
    });

    return JSON.parse(response.choices[0].message.content);
  } catch (error) {
    console.error('Content optimization error:', error);
    throw new Error('Content optimization failed');
  }
};

/**
 * Generate agent profile from user data
 */
const generateAgentProfile = async (userId, userName, country) => {
  try {
    const prompt = `Generate a professional real estate agent profile for ${userName} in ${country}. Include:
    1. Agency name (creative and professional)
    2. Professional bio (3-4 sentences)
    3. Specializations (3-5 areas)
    4. Key achievements (2-3)
    5. Professional motto

    Return JSON format: {agencyName: string, bio: string, specializations: array, achievements: array, motto: string}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: "You are a professional profile writer for real estate agents in East Africa."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.8,
      max_tokens: 500
    });

    const profileData = JSON.parse(response.choices[0].message.content);
    
    return {
      user: userId,
      agencyName: profileData.agencyName,
      profilePage: {
        bio: profileData.bio,
        specializations: profileData.specializations
      },
      awards: profileData.achievements.map(achievement => ({
        title: achievement,
        year: new Date().getFullYear() - Math.floor(Math.random() * 5),
        issuer: "Industry Recognition"
      }))
    };
  } catch (error) {
    console.error('Profile generation error:', error);
    
    // Fallback profile
    return {
      user: userId,
      agencyName: `${userName} Real Estate`,
      profilePage: {
        bio: `Professional real estate agent based in ${country}, dedicated to helping clients find their perfect property.`,
        specializations: ['residential', 'commercial']
      }
    };
  }
};

/**
 * Analyze sentiment of reviews
 */
const analyzeSentiment = async (reviews) => {
  try {
    const reviewTexts = reviews.map(r => r.comment).join('\n\n');
    
    const prompt = `Analyze the sentiment of these real estate reviews and provide insights:
    
    Reviews:
    ${reviewTexts}
    
    Analyze for:
    1. Overall sentiment (positive/negative/neutral)
    2. Key themes mentioned
    3. Common praises
    4. Common complaints
    5. Suggestions for improvement
    
    Return JSON format: {sentiment: string, themes: array, praises: array, complaints: array, suggestions: array}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: "You are a sentiment analysis expert for real estate reviews."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 800
    });

    return JSON.parse(response.choices[0].message.content);
  } catch (error) {
    console.error('Sentiment analysis error:', error);
    throw new Error('Sentiment analysis failed');
  }
};

/**
 * Get legal information for specific country
 */
const getLegalInformation = async (country) => {
  try {
    const prompt = `Provide key real estate legal information for ${country} focusing on:
    1. Rental laws and tenant rights
    2. Property purchase procedures for foreigners
    3. Required documentation
    4. Tax implications
    5. Common legal pitfalls to avoid
    
    Keep it concise and practical for property owners and renters.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: "You are a legal expert specializing in East African real estate laws."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.2,
      max_tokens: 800
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error('Legal info error:', error);
    
    // Fallback legal information
    const fallbackInfo = {
      Kenya: "In Kenya, rental agreements are typically for 1 year with 1-2 month security deposit. Foreigners can own property but require specific permits for certain areas.",
      Uganda: "In Uganda, property registration is through the Ministry of Lands. Foreign ownership is permitted but with certain restrictions on land size.",
      Tanzania: "In Tanzania, foreigners can own property through long-term leases (up to 99 years) but cannot own land outright."
    };
    
    return fallbackInfo[country] || "Legal information for this country is not available.";
  }
};

module.exports = {
  translateContent,
  detectFraud,
  optimizeContent,
  generateAgentProfile,
  analyzeSentiment,
  getLegalInformation
};