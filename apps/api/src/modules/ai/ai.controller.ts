import { Request, Response, NextFunction } from 'express';
import { OpenAI } from 'openai';
import { prisma } from '../../config/database';
import { createError } from '../../middleware/errorHandler';

// Initialize OpenAI client optionally (if key is set)
const apiKey = process.env.OPENAI_API_KEY;
const openai = apiKey ? new OpenAI({ apiKey }) : null;

// ─── Fallback Local Planner ───────────────────────────────────────
// Generates a complete, high-quality dynamic itinerary when OpenAI is unavailable
function generateLocalItinerary(
  budget: number,
  duration: number,
  interests: string[],
  groupType: string
): any {
  const days: any[] = [];
  const activitiesByInterest: Record<string, string[]> = {
    nature: ['Hike up Ella Rock for sunrise views', 'Visit the Ravana Waterfalls', 'Safari in Yala National Park to spot leopards', 'Walk through Royal Botanical Gardens in Peradeniya'],
    culture: ['Explore Sigiriya Rock Fortress (8th wonder of the ancient world)', 'Visit the sacred Temple of the Tooth Relic in Kandy', 'Walk around the ancient ruins of Polonnaruwa', 'Climb Dambulla Cave Temple'],
    beach: ['Relax on the golden sands of Mirissa Beach', 'Take a surf lesson in Weligama or Arugam Bay', 'Go whale watching in the Indian Ocean', 'Explore Galle Dutch Fort at sunset'],
    adventure: ['White water rafting in Kitulgala', 'Train journey from Kandy to Ella through tea plantations', 'Climb Sri Pada (Adam\'s Peak) at night', 'Snorkeling or diving in Hikkaduwa'],
    food: ['Traditional Sri Lankan cooking class in Galle', 'Tea factory tour and tea tasting in Nuwara Eliya', 'Street food tour in Pettah Market, Colombo', 'Seafood dinner on the beach in Hikkaduwa'],
  };

  const selectedInterests = interests.length > 0 ? interests : ['nature', 'culture', 'beach'];

  for (let i = 1; i <= duration; i++) {
    const interest = selectedInterests[(i - 1) % selectedInterests.length];
    const pool = activitiesByInterest[interest] || activitiesByInterest['nature'];
    const activity1 = pool[(i - 1) % pool.length];
    const activity2 = pool[i % pool.length];

    let accommodation = 'Luxury Boutique Resort';
    if (budget < 1000) {
      accommodation = 'Cozy Eco-Lodge / Guesthouse';
    } else if (budget < 2500) {
      accommodation = 'Premium Beachside Hotel';
    }

    days.push({
      day: i,
      title: `Exploring Sri Lanka's ${interest.toUpperCase()} Highlights`,
      description: `A fantastic day focused on ${interest} in the heart of Sri Lanka.`,
      activities: [
        activity1,
        `Enjoy a delicious traditional rice and curry lunch`,
        activity2,
        `Relax at the accommodation and enjoy local hospitality`,
      ],
      accommodation,
      meals: ['Breakfast', 'Lunch', 'Dinner'],
    });
  }

  return days;
}

// ─── POST /api/ai/planner ─────────────────────────────────────────
export async function getAIItinerary(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { budget, duration, interests, groupType, groupSize } = req.body as {
      budget: number;
      duration: number;
      interests: string[];
      groupType: string;
      groupSize: number;
    };

    if (!budget || !duration) {
      throw createError('Budget and duration are required parameters', 400);
    }

    // 1. Fetch matching tour packages from the database to recommend
    const packages = await prisma.tourPackage.findMany({
      where: {
        isActive: true,
        price: { lte: budget },
      },
      take: 3,
      orderBy: { rating: 'desc' },
      include: { destination: true },
    });

    // 2. Call OpenAI if available, else use premium local generator
    if (openai) {
      try {
        const prompt = `You are a world-class travel planner specializing in Sri Lanka.
Create a detailed day-by-day travel itinerary for a trip to Sri Lanka based on the following:
- Budget: $${budget} USD
- Duration: ${duration} days
- Group Type: ${groupType} (Size: ${groupSize})
- Interests: ${interests.join(', ')}

Please recommend activities, meals, and accommodations that fit the budget.
Format the output as a clean, structured JSON object with the following fields:
{
  "summary": "Short paragraph summary of the trip",
  "estimatedCost": number,
  "itinerary": [
    {
      "day": number,
      "title": "Title for this day",
      "description": "Short summary description",
      "activities": ["Activity 1", "Activity 2", "Activity 3"],
      "accommodation": "Name or type of lodging",
      "meals": ["Breakfast", "Lunch", "Dinner"]
    }
  ],
  "tips": ["Tip 1", "Tip 2", "Tip 3"]
}
Only return the raw JSON object. Do not include markdown code block syntax (like \`\`\`json).`;

        const completion = await openai.chat.completions.create({
          model: 'gpt-4o',
          messages: [{ role: 'user', content: prompt }],
          response_format: { type: 'json_object' },
        });

        const content = completion.choices[0].message.content;
        if (content) {
          const parsed = JSON.parse(content);
          res.json({
            success: true,
            data: {
              summary: parsed.summary,
              estimatedCost: parsed.estimatedCost || budget * 0.85,
              itinerary: parsed.itinerary,
              recommendedPackages: packages,
              tips: parsed.tips || [
                'Drink bottled water and stay hydrated.',
                'Hire a private driver for comfortable travel.',
                'Purchase a local SIM card at the airport.',
              ],
            },
          });
          return;
        }
      } catch (err) {
        console.error('OpenAI Itinerary Error, falling back to local generator:', err);
      }
    }

    // Fallback response when OpenAI is not configured or fails
    const localItinerary = generateLocalItinerary(budget, duration, interests, groupType);
    res.json({
      success: true,
      message: 'Itinerary generated successfully (using offline planner)',
      data: {
        summary: `A personalized ${duration}-day tour exploring the best of Sri Lanka, customized for ${groupType} travel with a focus on ${interests.join(', ')}.`,
        estimatedCost: Math.round(budget * 0.8),
        itinerary: localItinerary,
        recommendedPackages: packages,
        tips: [
          'Purchase a Dialog or Mobitel SIM card at Colombo Airport for fast internet.',
          'Always carry some local currency (LKR) for small shops and tuk-tuks.',
          'Dress modestly (cover shoulders and knees) when visiting sacred temples.',
          'Apply insect repellent, especially in wildlife parks and forests.',
        ],
      },
    });
  } catch (error) {
    next(error);
  }
}

// ─── POST /api/ai/chat (Standard or Streaming SSE) ────────────────
export async function handleAIChat(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { message, history } = req.body as {
      message: string;
      history?: Array<{ role: 'user' | 'assistant'; content: string }>;
    };

    if (!message) {
      throw createError('Message is required', 400);
    }

    const systemPrompt = `You are the friendly AI Travel Assistant for "WP Tours & Travels" (website: https://wptours.com, Phone: +94 711 275 414, Email: wasanthawasantha364@gmail.com, Location: Galle, Sri Lanka).
Your goal is to assist customers in planning their dream trip to Sri Lanka.
Be enthusiastic, polite, and knowledgeable about Sri Lankan attractions like Sigiriya, Ella, Kandy, Galle, Yala, Mirissa, Nuwara Eliya, Trincomalee, and more.
Always recommend WP Tours & Travels services, including our custom tour packages, luxury transport, and handpicked hotel bookings.
If the customer wants to book a trip, tell them they can browse our Packages page or contact our customer support team directly at +94 711 275 414 via phone or WhatsApp.`;

    if (openai) {
      try {
        const messages: any[] = [
          { role: 'system', content: systemPrompt },
          ...(history || []).map((h) => ({ role: h.role, content: h.content })),
          { role: 'user', content: message },
        ];

        const completion = await openai.chat.completions.create({
          model: 'gpt-4o',
          messages,
        });

        res.json({
          success: true,
          data: {
            response: completion.choices[0].message.content,
          },
        });
        return;
      } catch (err) {
        console.error('OpenAI Chat Error, falling back to local responses:', err);
      }
    }

    // Fallback simple keyword-based response if OpenAI is unavailable
    let response = `Thank you for reaching out to WP Tours & Travels. I am currently operating in offline mode. 
For immediate bookings, customized itineraries, or inquiries, please contact our Galle office directly:
📞 Phone/WhatsApp: +94 711 275 414
✉️ Email: wasanthawasantha364@gmail.com

Our premium Sri Lanka tours cover destinations like Sigiriya, Ella tea plantations, Kandy temples, Galle Fort, and leopard safaris in Yala. Let us know how we can help!`;

    const lowerMsg = message.toLowerCase();
    if (lowerMsg.includes('price') || lowerMsg.includes('cost') || lowerMsg.includes('how much')) {
      response = `Our Sri Lankan tour package prices vary based on duration and luxury levels:
- Budget Tours: Start at $350 per person (includes eco-lodges, transport, select entry passes).
- Luxury Tours: Start at $1,200 per person (includes 5-star boutique hotels, private AC luxury van with English-speaking guide, all monument fees, safari rides).
Contact us at +94 711 275 414 or email wasanthawasantha364@gmail.com for a detailed quote.`;
    } else if (lowerMsg.includes('sigiriya') || lowerMsg.includes('ella') || lowerMsg.includes('galle') || lowerMsg.includes('safari')) {
      response = `That is an excellent destination! Sri Lanka is famous for:
- Sigiriya: Climb the majestic Lion Rock fortress and see ancient frescoes.
- Ella: Walk along the Nine Arch Bridge and enjoy stunning mountain hikes.
- Galle: Stroll through the cobblestone streets of the historic Dutch Fort.
- Yala: Experience a thrilling leopard safari.
WP Tours & Travels offers private guided excursions to all these sites. Chat with us on WhatsApp (+94711275414) to customize your trip!`;
    }

    res.json({
      success: true,
      data: { response },
    });
  } catch (error) {
    next(error);
  }
}
