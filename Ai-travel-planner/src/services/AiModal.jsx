// src/services/gemini.js
export const generateTripPlan = async ({ location, days, budget, traveller }) => {
  const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
  const endpoint = `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;

  const prompt = `Generate Travel Plan for Location: ${location}, for ${days} Days for ${traveller} with a ${budget} budget. 
Give me a Hotels options list with HotelName, Hotel address, Price, hotel image url, geo coordinates, rating, descriptions 
and suggest itinerary with placeName, Place Details, Place Image Url, Geo Coordinates, ticket Pricing, 
Time to travel each of the location for ${days} days with each day plan with best time to visit in JSON format.`;

  console.log("Gemini Prompt:", prompt);

  const body = {
    contents: [
      {
        role: "user",
        parts: [{ text: prompt }]
      }
    ]
  };

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Gemini API failed: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
    }

    const result = await response.json();
    const generatedText = result?.candidates?.[0]?.content?.parts?.[0]?.text;
    return generatedText || "No response content found";
  } catch (error) {
    console.error("Gemini API error:", error);
    throw error;
  }
};
