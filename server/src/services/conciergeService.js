import Anthropic from '@anthropic-ai/sdk';

const DESTINATION_INFO = {
  'New York': {
    pack: 'a warm layer even outside of winter — the wind off the rivers cuts through a light jacket',
    local: 'grab a bagel in the West Village before you start sightseeing',
  },
  'Los Angeles': {
    pack: 'layers you can shed by afternoon — mornings run cooler than the sunny skyline suggests',
    local: 'catch sunset at Griffith Observatory before heading out for dinner',
  },
  Chicago: {
    pack: 'a windproof jacket no matter the season — the lakefront wind is no joke',
    local: 'walk the Riverwalk and grab a deep-dish slice away from the tourist strip',
  },
  Miami: {
    pack: 'light, breathable clothing and sunscreen — humidity sneaks up fast',
    local: 'skip South Beach for lunch and try a Cuban sandwich in Little Havana instead',
  },
  Denver: {
    pack: 'a layer for sudden temperature swings — the altitude makes weather change quickly',
    local: 'give yourself a day to acclimate before anything strenuous, then explore the RiNo Art District',
  },
  Seattle: {
    pack: 'a light rain shell rather than a bulky umbrella — locals rarely carry one',
    local: 'wander Pike Place Market early, before the crowds arrive',
  },
  London: {
    pack: 'a compact umbrella and a versatile layer — the weather can shift within an hour',
    local: 'find a proper afternoon tea away from the main tourist strips for better value',
  },
  Paris: {
    pack: 'comfortable walking shoes — the city rewards wandering more than any itinerary',
    local: 'pick up a fresh baguette and cheese for a picnic instead of a sit-down lunch',
  },
  Dallas: {
    pack: 'a light layer for aggressively air-conditioned interiors, even in warm months',
    local: 'try a plate of Tex-Mex in the Bishop Arts District',
  },
  Boston: {
    pack: 'a warm layer and sturdy shoes for the cobblestones along the Freedom Trail',
    local: 'grab chowder near the harbor before wandering through Beacon Hill',
  },
  'San Francisco': {
    pack: 'layers no matter the forecast — the fog can roll in and change everything within the hour',
    local: 'ride a cable car early to beat the lines, then walk down through Chinatown',
  },
  Tokyo: {
    pack: 'comfortable shoes for a lot of walking, plus a compact bag for train commutes',
    local: 'find a small neighborhood ramen shop rather than the famous tourist spots',
  },
};

const DEFAULT_INFO = {
  pack: 'a versatile layer and comfortable walking shoes, since airport and city weather can differ',
  local: 'ask your hotel for one place locals actually eat, not just the guidebook favorites',
};

function templatedNote(destination, month) {
  const info = DESTINATION_INFO[destination] || DEFAULT_INFO;
  return (
    `Heading to ${destination} in ${month}? Pack ${info.pack}, and check the local forecast a few days out so you're not caught off guard. ` +
    `${month} is a fine time to visit — just build a little flexibility into your plans in case the weather shifts. ` +
    `Once you're settled in, ${info.local}. Safe travels, and enjoy ${destination}!`
  );
}

let cachedClient;
function getClient() {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  if (!cachedClient) cachedClient = new Anthropic();
  return cachedClient;
}

export async function generateConciergeNote({ destination, month }) {
  const anthropic = getClient();
  if (!anthropic) {
    return templatedNote(destination, month);
  }

  try {
    const response = await anthropic.messages.create({
      model: 'claude-opus-5',
      max_tokens: 400,
      thinking: { type: 'adaptive' },
      output_config: { effort: 'low' },
      system:
        'You are a warm, concise trip concierge for a retro-themed airline called SkyRoute. ' +
        'Write short personalized notes for travelers, no headers or bullet points, just flowing prose.',
      messages: [
        {
          role: 'user',
          content:
            `Write a 3-4 sentence "Trip Concierge" note for a traveler flying to ${destination} in ${month}. ` +
            `Include one packing tip suited to that destination and month, a brief note on whether ${month} ` +
            `is a good time to visit, and one specific local tip (a food, neighborhood, or activity). ` +
            'Keep it warm, concise, and free of headers or bullet points.',
        },
      ],
    });

    if (response.stop_reason === 'refusal') {
      return templatedNote(destination, month);
    }

    const textBlock = response.content.find((block) => block.type === 'text');
    const text = textBlock?.text?.trim();
    return text || templatedNote(destination, month);
  } catch (err) {
    console.error('Trip Concierge note generation failed, using fallback:', err.message);
    return templatedNote(destination, month);
  }
}
