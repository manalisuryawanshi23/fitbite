import {
  users,
  userProfiles,
  mealPlans,
  meals,
  progressEntries,
  sharedMealPlans,
  type User,
  type UpsertUser,
  type UserProfile,
  type InsertUserProfile,
  type MealPlan,
  type InsertMealPlan,
  type Meal,
  type InsertMeal,
  type ProgressEntry,
  type InsertProgressEntry,
  type SharedMealPlan,
  type InsertSharedMealPlan,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // User profile operations
  getUserProfile(userId: string): Promise<UserProfile | undefined>;
  createUserProfile(profile: InsertUserProfile): Promise<UserProfile>;
  updateUserProfile(userId: string, profile: Partial<InsertUserProfile>): Promise<UserProfile>;
  
  // Meal plan operations
  createMealPlan(mealPlan: InsertMealPlan): Promise<MealPlan>;
  getMealPlan(id: string): Promise<MealPlan | undefined>;
  getUserMealPlans(userId: string): Promise<MealPlan[]>;
  getActiveMealPlan(userId: string): Promise<MealPlan | undefined>;
  
  // Meal operations
  createMeal(meal: InsertMeal): Promise<Meal>;
  getMealsByPlanId(mealPlanId: string): Promise<Meal[]>;
  getMealsByDay(mealPlanId: string, day: number): Promise<Meal[]>;
  
  // Progress operations
  createProgressEntry(entry: InsertProgressEntry): Promise<ProgressEntry>;
  getUserProgressEntries(userId: string, limit?: number): Promise<ProgressEntry[]>;
  getLatestProgress(userId: string): Promise<ProgressEntry | undefined>;
  
  // Sharing operations
  createSharedMealPlan(shared: InsertSharedMealPlan): Promise<SharedMealPlan>;
  getSharedMealPlan(shareToken: string): Promise<SharedMealPlan | undefined>;
}

export class DatabaseStorage implements IStorage {
  // User operations (IMPORTANT) these user operations are mandatory for Replit Auth.
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // User profile operations
  async getUserProfile(userId: string): Promise<UserProfile | undefined> {
    const [profile] = await db
      .select()
      .from(userProfiles)
      .where(eq(userProfiles.userId, userId));
    return profile;
  }

  async createUserProfile(profile: InsertUserProfile): Promise<UserProfile> {
    const [newProfile] = await db
      .insert(userProfiles)
      .values(profile)
      .returning();
    return newProfile;
  }

  async updateUserProfile(userId: string, profile: Partial<InsertUserProfile>): Promise<UserProfile> {
    const [updatedProfile] = await db
      .update(userProfiles)
      .set({ ...profile, updatedAt: new Date() })
      .where(eq(userProfiles.userId, userId))
      .returning();
    return updatedProfile;
  }

  // Meal plan operations
  async createMealPlan(mealPlan: InsertMealPlan): Promise<MealPlan> {
    // Deactivate existing meal plans for this user
    await db
      .update(mealPlans)
      .set({ isActive: false })
      .where(eq(mealPlans.userId, mealPlan.userId));

    const [newMealPlan] = await db
      .insert(mealPlans)
      .values(mealPlan)
      .returning();
    return newMealPlan;
  }

  async getMealPlan(id: string): Promise<MealPlan | undefined> {
    const [mealPlan] = await db
      .select()
      .from(mealPlans)
      .where(eq(mealPlans.id, id));
    return mealPlan;
  }

  async getUserMealPlans(userId: string): Promise<MealPlan[]> {
    return await db
      .select()
      .from(mealPlans)
      .where(eq(mealPlans.userId, userId))
      .orderBy(desc(mealPlans.createdAt));
  }

  async getActiveMealPlan(userId: string): Promise<MealPlan | undefined> {
    const [activePlan] = await db
      .select()
      .from(mealPlans)
      .where(and(eq(mealPlans.userId, userId), eq(mealPlans.isActive, true)))
      .orderBy(desc(mealPlans.createdAt));
    return activePlan;
  }

  // Meal operations
  async createMeal(meal: InsertMeal): Promise<Meal> {
    const [newMeal] = await db
      .insert(meals)
      .values(meal)
      .returning();
    return newMeal;
  }

  async getMealsByPlanId(mealPlanId: string): Promise<Meal[]> {
    return await db
      .select()
      .from(meals)
      .where(eq(meals.mealPlanId, mealPlanId))
      .orderBy(meals.day, meals.mealType);
  }

  async getMealsByDay(mealPlanId: string, day: number): Promise<Meal[]> {
    return await db
      .select()
      .from(meals)
      .where(and(eq(meals.mealPlanId, mealPlanId), eq(meals.day, day)))
      .orderBy(meals.mealType);
  }

  // Progress operations
  async createProgressEntry(entry: InsertProgressEntry): Promise<ProgressEntry> {
    const [newEntry] = await db
      .insert(progressEntries)
      .values(entry)
      .returning();
    return newEntry;
  }

  async getUserProgressEntries(userId: string, limit = 30): Promise<ProgressEntry[]> {
    return await db
      .select()
      .from(progressEntries)
      .where(eq(progressEntries.userId, userId))
      .orderBy(desc(progressEntries.recordedAt))
      .limit(limit);
  }

  async getLatestProgress(userId: string): Promise<ProgressEntry | undefined> {
    const [latest] = await db
      .select()
      .from(progressEntries)
      .where(eq(progressEntries.userId, userId))
      .orderBy(desc(progressEntries.recordedAt))
      .limit(1);
    return latest;
  }

  // Sharing operations
  async createSharedMealPlan(shared: InsertSharedMealPlan): Promise<SharedMealPlan> {
    const [newShared] = await db
      .insert(sharedMealPlans)
      .values(shared)
      .returning();
    return newShared;
  }

  async getSharedMealPlan(shareToken: string): Promise<SharedMealPlan | undefined> {
    const [shared] = await db
      .select()
      .from(sharedMealPlans)
      .where(eq(sharedMealPlans.shareToken, shareToken));
    return shared;
  }
}

export const storage = new DatabaseStorage();
