import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface MealPlanRequest {
  fitnessGoal: "weight_loss" | "weight_gain" | "maintenance";
  culture: "indian" | "mediterranean" | "asian" | "american";
  dietaryPreferences: string[];
  currentWeight?: number;
  goalWeight?: number;
  age?: number;
  height?: number;
}

export interface GeneratedMeal {
  name: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  suggestedTime: string;
}

export interface GeneratedMealPlan {
  title: string;
  days: Array<{
    day: number;
    breakfast: GeneratedMeal;
    lunch: GeneratedMeal;
    dinner: GeneratedMeal;
    snack: GeneratedMeal;
  }>;
  totalDailyCalories: number;
  notes: string;
}

export async function generateMealPlan(request: MealPlanRequest): Promise<GeneratedMealPlan> {
  try {
    const prompt = createMealPlanPrompt(request);

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: "You are an expert nutritionist and meal planner. Create detailed, culturally authentic, and nutritionally balanced meal plans. Always respond with valid JSON format matching the requested structure.",
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            title: { type: "string" },
            days: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  day: { type: "number" },
                  breakfast: {
                    type: "object",
                    properties: {
                      name: { type: "string" },
                      description: { type: "string" },
                      ingredients: { type: "array", items: { type: "string" } },
                      instructions: { type: "array", items: { type: "string" } },
                      calories: { type: "number" },
                      protein: { type: "number" },
                      carbs: { type: "number" },
                      fat: { type: "number" },
                      suggestedTime: { type: "string" }
                    },
                    required: ["name", "description", "ingredients", "instructions", "calories", "protein", "carbs", "fat", "suggestedTime"]
                  },
                  lunch: {
                    type: "object",
                    properties: {
                      name: { type: "string" },
                      description: { type: "string" },
                      ingredients: { type: "array", items: { type: "string" } },
                      instructions: { type: "array", items: { type: "string" } },
                      calories: { type: "number" },
                      protein: { type: "number" },
                      carbs: { type: "number" },
                      fat: { type: "number" },
                      suggestedTime: { type: "string" }
                    },
                    required: ["name", "description", "ingredients", "instructions", "calories", "protein", "carbs", "fat", "suggestedTime"]
                  },
                  dinner: {
                    type: "object",
                    properties: {
                      name: { type: "string" },
                      description: { type: "string" },
                      ingredients: { type: "array", items: { type: "string" } },
                      instructions: { type: "array", items: { type: "string" } },
                      calories: { type: "number" },
                      protein: { type: "number" },
                      carbs: { type: "number" },
                      fat: { type: "number" },
                      suggestedTime: { type: "string" }
                    },
                    required: ["name", "description", "ingredients", "instructions", "calories", "protein", "carbs", "fat", "suggestedTime"]
                  },
                  snack: {
                    type: "object",
                    properties: {
                      name: { type: "string" },
                      description: { type: "string" },
                      ingredients: { type: "array", items: { type: "string" } },
                      instructions: { type: "array", items: { type: "string" } },
                      calories: { type: "number" },
                      protein: { type: "number" },
                      carbs: { type: "number" },
                      fat: { type: "number" },
                      suggestedTime: { type: "string" }
                    },
                    required: ["name", "description", "ingredients", "instructions", "calories", "protein", "carbs", "fat", "suggestedTime"]
                  }
                },
                required: ["day", "breakfast", "lunch", "dinner", "snack"]
              }
            },
            totalDailyCalories: { type: "number" },
            notes: { type: "string" }
          },
          required: ["title", "days", "totalDailyCalories", "notes"]
        }
      },
      contents: prompt,
    });

    const rawJson = response.text;
    console.log(`Gemini response JSON: ${rawJson}`);

    if (rawJson) {
      const result: GeneratedMealPlan = JSON.parse(rawJson);
      
      // Validate the response structure
      if (!result.title || !result.days || !Array.isArray(result.days)) {
        throw new Error("Invalid meal plan structure received from AI");
      }

      return result;
    } else {
      throw new Error("Empty response from Gemini model");
    }
  } catch (error: any) {
    console.error("Error generating meal plan:", error);
    
    // Handle specific Gemini errors
    if (error.message && error.message.includes('quota')) {
      throw new Error("Gemini API quota exceeded. Please check your Google AI quota at https://makersuite.google.com/");
    }
    
    if (error.message && error.message.includes('API key')) {
      throw new Error("Invalid Gemini API key. Please check your API key configuration.");
    }
    
    throw new Error("Failed to generate meal plan: " + (error.message || "Unknown error occurred"));
  }
}

function createMealPlanPrompt(request: MealPlanRequest): string {
  const { fitnessGoal, culture, dietaryPreferences, currentWeight, goalWeight, age, height } = request;

  const goalDescription = {
    weight_loss: "weight loss with a sustainable calorie deficit",
    weight_gain: "healthy weight gain with muscle building focus",
    maintenance: "maintaining current weight with balanced nutrition"
  }[fitnessGoal];

  const cultureDescription = {
    indian: "authentic Indian cuisine with traditional spices and cooking methods",
    mediterranean: "Mediterranean diet with fresh vegetables, olive oil, and seafood",
    asian: "Asian cuisine focusing on stir-fries, rice, and balanced flavors",
    american: "American cuisine with healthy twists on familiar dishes"
  }[culture];

  let dietaryRestrictions = "";
  if (dietaryPreferences.length > 0) {
    dietaryRestrictions = `The meal plan must be ${dietaryPreferences.join(", ")} friendly. `;
  }

  const userStats = currentWeight ? `Current weight: ${currentWeight}kg. ` : "";
  const targetStats = goalWeight ? `Goal weight: ${goalWeight}kg. ` : "";
  const ageInfo = age ? `Age: ${age} years. ` : "";
  const heightInfo = height ? `Height: ${height}cm. ` : "";

  return `Create a detailed 7-day meal plan for ${goalDescription} featuring ${cultureDescription}. 

${dietaryRestrictions}${userStats}${targetStats}${ageInfo}${heightInfo}

Please provide the response in the following JSON format:
{
  "title": "Descriptive title for the meal plan",
  "days": [
    {
      "day": 1,
      "breakfast": {
        "name": "Meal name",
        "description": "Brief description of the dish",
        "ingredients": ["ingredient 1", "ingredient 2", "ingredient 3"],
        "instructions": ["step 1", "step 2", "step 3"],
        "calories": 320,
        "protein": 12.5,
        "carbs": 45.0,
        "fat": 8.2,
        "suggestedTime": "8:00 AM"
      },
      "lunch": { /* same structure */ },
      "dinner": { /* same structure */ },
      "snack": { /* same structure */ }
    }
    /* repeat for days 2-7 */
  ],
  "totalDailyCalories": 1400,
  "notes": "Additional tips and notes about the meal plan"
}

Requirements:
- Each meal should be culturally authentic and use traditional ingredients
- Include detailed cooking instructions (3-5 steps per meal)
- Provide accurate nutritional information
- Ensure meals are balanced and support the fitness goal
- Include variety across the 7 days
- Consider meal prep feasibility
- Use seasonal and commonly available ingredients
- Provide appropriate portion sizes for the goal`;
}

export async function analyzeFoodImage(base64Image: string): Promise<{ description: string; estimatedCalories: number; ingredients: string[] }> {
  try {
    const contents = [
      {
        inlineData: {
          data: base64Image,
          mimeType: "image/jpeg",
        },
      },
      "Analyze this food image and provide a detailed description, estimated calories, and list of ingredients. Respond in JSON format with fields: description, estimatedCalories, ingredients (array).",
    ];

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            description: { type: "string" },
            estimatedCalories: { type: "number" },
            ingredients: { type: "array", items: { type: "string" } }
          },
          required: ["description", "estimatedCalories", "ingredients"]
        }
      },
      contents: contents,
    });

    const rawJson = response.text;
    return JSON.parse(rawJson || "{}");
  } catch (error) {
    console.error("Error analyzing food image:", error);
    throw new Error("Failed to analyze food image: " + (error as Error).message);
  }
}
