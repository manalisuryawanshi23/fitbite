import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { generateMealPlan } from "./services/openai";
import { generateMealPlanPDF } from "./services/pdfGenerator";
import { 
  insertUserProfileSchema, 
  insertMealPlanSchema, 
  insertProgressEntrySchema,
  type InsertMeal 
} from "@shared/schema";
import { randomUUID } from "crypto";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User profile routes
  app.get('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getUserProfile(userId);
      res.json(profile);
    } catch (error) {
      console.error("Error fetching profile:", error);
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  app.post('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profileData = insertUserProfileSchema.parse({
        ...req.body,
        userId
      });

      const existingProfile = await storage.getUserProfile(userId);
      let profile;
      
      if (existingProfile) {
        profile = await storage.updateUserProfile(userId, profileData);
      } else {
        profile = await storage.createUserProfile(profileData);
      }

      res.json(profile);
    } catch (error) {
      console.error("Error saving profile:", error);
      res.status(500).json({ message: "Failed to save profile" });
    }
  });

  // Meal plan generation route
  app.post('/api/meal-plans/generate', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { fitnessGoal, culture, dietaryPreferences, currentWeight, goalWeight, age, height } = req.body;

      if (!fitnessGoal || !culture) {
        return res.status(400).json({ message: "Fitness goal and culture are required" });
      }

      // Generate meal plan using OpenAI
      const generatedPlan = await generateMealPlan({
        fitnessGoal,
        culture,
        dietaryPreferences: dietaryPreferences || [],
        currentWeight,
        goalWeight,
        age,
        height
      });

      // Save meal plan to database
      const mealPlanData = insertMealPlanSchema.parse({
        userId,
        title: generatedPlan.title,
        fitnessGoal,
        culture,
        dietaryPreferences: dietaryPreferences || [],
        totalCalories: generatedPlan.totalDailyCalories,
        durationDays: 7,
        isActive: true
      });

      const mealPlan = await storage.createMealPlan(mealPlanData);

      // Save individual meals
      const meals = [];
      for (const dayData of generatedPlan.days) {
        const mealTypes = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
        
        for (const mealType of mealTypes) {
          const mealData = dayData[mealType];
          
          const meal: InsertMeal = {
            mealPlanId: mealPlan.id,
            day: dayData.day,
            mealType,
            name: mealData.name,
            description: mealData.description,
            ingredients: mealData.ingredients,
            instructions: mealData.instructions,
            calories: mealData.calories,
            protein: mealData.protein.toString(),
            carbs: mealData.carbs.toString(),
            fat: mealData.fat.toString(),
            suggestedTime: mealData.suggestedTime
          };

          const savedMeal = await storage.createMeal(meal);
          meals.push(savedMeal);
        }
      }

      res.json({
        mealPlan,
        meals,
        notes: generatedPlan.notes
      });
    } catch (error: any) {
      console.error("Error generating meal plan:", error);
      
      // Return specific error messages to help users understand the issue
      if (error.message.includes('quota exceeded')) {
        return res.status(402).json({ 
          message: "OpenAI API quota exceeded",
          details: "Your OpenAI account has run out of credits. Please visit https://platform.openai.com/account/billing to add credits and continue using the AI meal planner.",
          action: "add_credits"
        });
      }
      
      if (error.message.includes('Invalid OpenAI API key')) {
        return res.status(401).json({ 
          message: "Invalid OpenAI API key",
          details: "Please check your OpenAI API key configuration.",
          action: "check_api_key"
        });
      }
      
      res.status(500).json({ 
        message: "Failed to generate meal plan",
        details: error.message || "An unexpected error occurred while generating your meal plan."
      });
    }
  });

  // Get active meal plan
  app.get('/api/meal-plans/active', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const mealPlan = await storage.getActiveMealPlan(userId);
      
      if (!mealPlan) {
        return res.json(null);
      }

      const meals = await storage.getMealsByPlanId(mealPlan.id);
      
      res.json({
        mealPlan,
        meals
      });
    } catch (error) {
      console.error("Error fetching active meal plan:", error);
      res.status(500).json({ message: "Failed to fetch meal plan" });
    }
  });

  // Get meal plan by ID
  app.get('/api/meal-plans/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      const mealPlan = await storage.getMealPlan(id);
      
      if (!mealPlan || mealPlan.userId !== userId) {
        return res.status(404).json({ message: "Meal plan not found" });
      }

      const meals = await storage.getMealsByPlanId(id);
      
      res.json({
        mealPlan,
        meals
      });
    } catch (error) {
      console.error("Error fetching meal plan:", error);
      res.status(500).json({ message: "Failed to fetch meal plan" });
    }
  });

  // Get meals for specific day
  app.get('/api/meal-plans/:id/day/:day', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id, day } = req.params;
      
      const mealPlan = await storage.getMealPlan(id);
      
      if (!mealPlan || mealPlan.userId !== userId) {
        return res.status(404).json({ message: "Meal plan not found" });
      }

      const meals = await storage.getMealsByDay(id, parseInt(day));
      
      res.json(meals);
    } catch (error) {
      console.error("Error fetching day meals:", error);
      res.status(500).json({ message: "Failed to fetch meals" });
    }
  });

  // Progress tracking routes
  app.post('/api/progress', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const progressData = insertProgressEntrySchema.parse({
        ...req.body,
        userId
      });

      const progress = await storage.createProgressEntry(progressData);
      res.json(progress);
    } catch (error) {
      console.error("Error saving progress:", error);
      res.status(500).json({ message: "Failed to save progress" });
    }
  });

  app.get('/api/progress', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { limit } = req.query;
      
      const progress = await storage.getUserProgressEntries(
        userId, 
        limit ? parseInt(limit as string) : undefined
      );
      
      res.json(progress);
    } catch (error) {
      console.error("Error fetching progress:", error);
      res.status(500).json({ message: "Failed to fetch progress" });
    }
  });

  // PDF generation route
  app.post('/api/meal-plans/:id/pdf', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      const mealPlan = await storage.getMealPlan(id);
      
      if (!mealPlan || mealPlan.userId !== userId) {
        return res.status(404).json({ message: "Meal plan not found" });
      }

      const meals = await storage.getMealsByPlanId(id);
      const user = await storage.getUser(userId);
      
      const pdfBuffer = await generateMealPlanPDF({
        mealPlan,
        meals,
        userName: user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : undefined
      });

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="FitBite-MealPlan-${mealPlan.title.replace(/[^a-zA-Z0-9]/g, '-')}.pdf"`);
      res.send(pdfBuffer);
    } catch (error) {
      console.error("Error generating PDF:", error);
      res.status(500).json({ message: "Failed to generate PDF" });
    }
  });

  // Share meal plan route
  app.post('/api/meal-plans/:id/share', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      const mealPlan = await storage.getMealPlan(id);
      
      if (!mealPlan || mealPlan.userId !== userId) {
        return res.status(404).json({ message: "Meal plan not found" });
      }

      const shareToken = randomUUID();
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // Expire in 7 days

      const sharedPlan = await storage.createSharedMealPlan({
        mealPlanId: id,
        shareToken,
        expiresAt
      });

      const baseUrl = req.protocol + '://' + req.get('host');
      const shareUrl = `${baseUrl}/shared/${shareToken}`;

      res.json({
        shareUrl,
        shareToken,
        expiresAt
      });
    } catch (error) {
      console.error("Error sharing meal plan:", error);
      res.status(500).json({ message: "Failed to share meal plan" });
    }
  });

  // Get shared meal plan (public route)
  app.get('/api/shared/:token', async (req: any, res) => {
    try {
      const { token } = req.params;
      
      const sharedPlan = await storage.getSharedMealPlan(token);
      
      if (!sharedPlan || (sharedPlan.expiresAt && sharedPlan.expiresAt < new Date())) {
        return res.status(404).json({ message: "Shared meal plan not found or expired" });
      }

      const mealPlan = await storage.getMealPlan(sharedPlan.mealPlanId);
      const meals = await storage.getMealsByPlanId(sharedPlan.mealPlanId);
      
      res.json({
        mealPlan,
        meals
      });
    } catch (error) {
      console.error("Error fetching shared meal plan:", error);
      res.status(500).json({ message: "Failed to fetch shared meal plan" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
