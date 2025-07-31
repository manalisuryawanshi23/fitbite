import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/Navigation";
import HeroSection from "@/components/HeroSection";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, FileText, TrendingUp, Calendar } from "lucide-react";
import { Link } from "wouter";
import type { UserProfile, MealPlan, Meal, ProgressEntry } from "@shared/schema";

export default function Home() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Fetch user profile
  const { data: profile } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
    retry: false,
    enabled: isAuthenticated,
  });

  // Fetch active meal plan with meals
  const { 
    data: activeMealPlan, 
    isLoading: isLoadingMealPlan,
    error: mealPlanError 
  } = useQuery<MealPlan & { meals: Meal[] } | null>({
    queryKey: ["/api/meal-plans/active"],
    retry: false,
    enabled: isAuthenticated,
  });

  // Fetch recent progress
  const { data: progressEntries } = useQuery<ProgressEntry[]>({
    queryKey: ["/api/progress"],
    retry: false,
    enabled: isAuthenticated,
  });

  // Handle errors with useEffect
  useEffect(() => {
    if (mealPlanError && isUnauthorizedError(mealPlanError as Error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [mealPlanError, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="loading-spinner w-8 h-8 border-4 border-fitbite-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      {/* Welcome Section */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Welcome to Your Nutrition Journey
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Your personalized AI-powered meal planning dashboard
            </p>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <Card className="card-hover cursor-pointer">
              <Link href="/generate">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 bg-fitbite-primary rounded-full flex items-center justify-center mx-auto mb-4">
                    <Plus className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Create New Plan</h3>
                  <p className="text-sm text-gray-600">Generate a new AI meal plan</p>
                </CardContent>
              </Link>
            </Card>

            <Card className="card-hover cursor-pointer">
              <Link href="/progress">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 bg-fitbite-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Track Progress</h3>
                  <p className="text-sm text-gray-600">Monitor your journey</p>
                </CardContent>
              </Link>
            </Card>

            <Card className="card-hover cursor-pointer">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Meal History</h3>
                <p className="text-sm text-gray-600">View past meal plans</p>
              </CardContent>
            </Card>

            <Card className="card-hover cursor-pointer">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Meal Calendar</h3>
                <p className="text-sm text-gray-600">Plan your week</p>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Active Meal Plan */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <FileText className="w-5 h-5 mr-2 text-fitbite-primary" />
                    Active Meal Plan
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoadingMealPlan ? (
                    <div className="flex items-center justify-center py-12">
                      <div className="loading-spinner w-6 h-6 border-4 border-fitbite-primary border-t-transparent rounded-full"></div>
                    </div>
                  ) : activeMealPlan ? (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {activeMealPlan.title}
                      </h3>
                      <div className="flex flex-wrap gap-2 mb-4">
                        <span className="px-3 py-1 bg-fitbite-accent text-fitbite-primary rounded-full text-sm font-medium">
                          {activeMealPlan.fitnessGoal.replace('_', ' ').toUpperCase()}
                        </span>
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                          {activeMealPlan.culture.toUpperCase()}
                        </span>
                        {activeMealPlan.dietaryPreferences.map((pref: string) => (
                          <span key={pref} className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                            {pref}
                          </span>
                        ))}
                      </div>
                      <p className="text-gray-600 mb-4">
                        {activeMealPlan.totalCalories && (
                          <span className="font-medium">{activeMealPlan.totalCalories} calories/day</span>
                        )}
                        {activeMealPlan.meals && (
                          <span className="ml-2">• {activeMealPlan.meals.length} meals planned</span>
                        )}
                      </p>
                      <div className="flex gap-3">
                        <Button asChild className="bg-fitbite-primary hover:bg-green-600">
                          <Link href={`/meal-plan/${activeMealPlan.id}`}>
                            View Plan
                          </Link>
                        </Button>
                        <Button variant="outline">
                          Download PDF
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <FileText className="w-8 h-8 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        No Active Meal Plan
                      </h3>
                      <p className="text-gray-600 mb-4">
                        Create your first AI-powered meal plan to get started
                      </p>
                      <Button asChild className="bg-fitbite-primary hover:bg-green-600">
                        <Link href="/generate">
                          Create Meal Plan
                        </Link>
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Profile Status */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Profile Status</CardTitle>
                </CardHeader>
                <CardContent>
                  {profile ? (
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Goal:</span>
                        <span className="font-medium">
                          {profile.fitnessGoal?.replace('_', ' ').toUpperCase() || 'Not set'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Cuisine:</span>
                        <span className="font-medium">
                          {profile.culture?.toUpperCase() || 'Not set'}
                        </span>
                      </div>
                      {profile.currentWeight && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Current Weight:</span>
                          <span className="font-medium">{profile.currentWeight} kg</span>
                        </div>
                      )}
                      {profile.goalWeight && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Goal Weight:</span>
                          <span className="font-medium">{profile.goalWeight} kg</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <p className="text-gray-600 mb-4">Complete your profile to get started</p>
                      <Button asChild variant="outline" size="sm">
                        <Link href="/generate">
                          Setup Profile
                        </Link>
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recent Progress */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Recent Progress</CardTitle>
                </CardHeader>
                <CardContent>
                  {progressEntries && progressEntries.length > 0 ? (
                    <div className="space-y-3">
                      {progressEntries.slice(0, 3).map((entry: any) => (
                        <div key={entry.id} className="flex justify-between items-center">
                          <span className="text-gray-600 text-sm">
                            {new Date(entry.recordedAt).toLocaleDateString()}
                          </span>
                          <span className="font-medium">{entry.weight} kg</span>
                        </div>
                      ))}
                      <Button asChild variant="outline" size="sm" className="w-full">
                        <Link href="/progress">
                          View All Progress
                        </Link>
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <p className="text-gray-600 mb-4">No progress entries yet</p>
                      <Button asChild variant="outline" size="sm">
                        <Link href="/progress">
                          Start Tracking
                        </Link>
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
