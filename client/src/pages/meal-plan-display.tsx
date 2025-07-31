import { useState, useEffect } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/Navigation";
import MealCard from "@/components/MealCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Download, Share2, Printer, Calendar } from "lucide-react";
import type { MealPlan, Meal } from "@shared/schema";

export default function MealPlanDisplay() {
  const { id } = useParams();
  const { toast } = useToast();
  const [selectedDay, setSelectedDay] = useState(1);

  // Fetch meal plan data
  const { 
    data: mealPlanData, 
    isLoading,
    error 
  } = useQuery<{ mealPlan: MealPlan; meals: Meal[] }>({
    queryKey: ["/api/meal-plans", id],
    retry: false,
    enabled: !!id,
  });

  // Handle errors with useEffect
  useEffect(() => {
    if (error && isUnauthorizedError(error as Error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [error, toast]);

  // PDF download mutation
  const downloadPDF = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", `/api/meal-plans/${id}/pdf`, {});
      return response.blob();
    },
    onSuccess: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `FitBite-MealPlan-${mealPlanData?.mealPlan?.title?.replace(/[^a-zA-Z0-9]/g, '-') || 'Plan'}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "PDF Downloaded",
        description: "Your meal plan has been downloaded successfully.",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Download Failed",
        description: "Failed to download PDF. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Share meal plan mutation
  const shareMealPlan = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", `/api/meal-plans/${id}/share`, {});
      return response.json();
    },
    onSuccess: (data) => {
      if (navigator.share) {
        navigator.share({
          title: `My FitBite Meal Plan - ${mealPlanData?.mealPlan?.title}`,
          text: "Check out my personalized 7-day meal plan!",
          url: data.shareUrl,
        }).catch(() => {
          // Fallback to copying to clipboard
          navigator.clipboard.writeText(data.shareUrl);
          toast({
            title: "Share Link Copied",
            description: "The share link has been copied to your clipboard.",
          });
        });
      } else {
        // Fallback to copying to clipboard
        navigator.clipboard.writeText(data.shareUrl);
        toast({
          title: "Share Link Copied",
          description: "The share link has been copied to your clipboard.",
        });
      }
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Share Failed",
        description: "Failed to create share link. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="flex items-center justify-center py-20">
          <div className="loading-spinner w-8 h-8 border-4 border-fitbite-primary border-t-transparent rounded-full"></div>
        </div>
      </div>
    );
  }

  if (error || !mealPlanData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-4xl mx-auto py-20 px-4 text-center">
          <div className="text-gray-500 mb-4">
            <Calendar className="w-16 h-16 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Meal Plan Not Found</h2>
            <p>The meal plan you're looking for doesn't exist or you don't have permission to view it.</p>
          </div>
        </div>
      </div>
    );
  }

  const { mealPlan, meals } = mealPlanData;

  // Group meals by day
  const mealsByDay = meals.reduce((acc: any, meal: any) => {
    if (!acc[meal.day]) acc[meal.day] = [];
    acc[meal.day].push(meal);
    return acc;
  }, {});

  // Get meals for selected day
  const selectedDayMeals = mealsByDay[selectedDay] || [];

  // Calculate daily totals for selected day
  const dailyTotals = selectedDayMeals.reduce((totals: any, meal: any) => ({
    calories: totals.calories + (meal.calories || 0),
    protein: totals.protein + (parseFloat(meal.protein) || 0),
    carbs: totals.carbs + (parseFloat(meal.carbs) || 0),
    fat: totals.fat + (parseFloat(meal.fat) || 0),
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{mealPlan.title}</h1>
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            <span className="px-3 py-1 bg-fitbite-accent text-fitbite-primary rounded-full text-sm font-medium">
              {mealPlan.fitnessGoal.replace('_', ' ').toUpperCase()}
            </span>
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
              {mealPlan.culture.toUpperCase()}
            </span>
            {mealPlan.dietaryPreferences.map((pref: string) => (
              <span key={pref} className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                {pref}
              </span>
            ))}
          </div>
          
          {/* Action Buttons */}
          <div className="flex flex-wrap justify-center gap-4">
            <Button 
              onClick={() => downloadPDF.mutate()}
              disabled={downloadPDF.isPending}
              className="bg-fitbite-primary hover:bg-green-600 text-white"
            >
              {downloadPDF.isPending ? (
                <div className="loading-spinner w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
              ) : (
                <Download className="w-4 h-4 mr-2" />
              )}
              Download PDF
            </Button>
            <Button 
              onClick={() => shareMealPlan.mutate()}
              disabled={shareMealPlan.isPending}
              className="bg-fitbite-secondary hover:bg-yellow-500 text-white"
            >
              {shareMealPlan.isPending ? (
                <div className="loading-spinner w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
              ) : (
                <Share2 className="w-4 h-4 mr-2" />
              )}
              Share Plan
            </Button>
            <Button 
              onClick={handlePrint}
              variant="outline" 
              className="border-gray-300"
            >
              <Printer className="w-4 h-4 mr-2" />
              Print
            </Button>
          </div>
        </div>

        {/* Day Navigation */}
        <div className="flex overflow-x-auto pb-4 mb-8 space-x-2">
          {[1, 2, 3, 4, 5, 6, 7].map((day) => (
            <Button
              key={day}
              onClick={() => setSelectedDay(day)}
              variant={selectedDay === day ? "default" : "outline"}
              className={`flex-shrink-0 min-w-max ${
                selectedDay === day 
                  ? "bg-fitbite-primary hover:bg-green-600 text-white" 
                  : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
              }`}
            >
              Day {day}
            </Button>
          ))}
        </div>

        {/* Meals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {['breakfast', 'lunch', 'snack', 'dinner'].map((mealType) => {
            const meal = selectedDayMeals.find((m: any) => m.mealType === mealType);
            if (!meal) {
              return (
                <Card key={mealType} className="opacity-50">
                  <CardContent className="p-6 text-center">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2 capitalize">
                      {mealType}
                    </h3>
                    <p className="text-gray-500">No meal planned</p>
                  </CardContent>
                </Card>
              );
            }
            return <MealCard key={meal.id} meal={meal} />;
          })}
        </div>

        {/* Daily Summary */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Day {selectedDay} Summary</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-fitbite-primary">
                  {dailyTotals.calories}
                </div>
                <div className="text-sm text-gray-600">Total Calories</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-fitbite-secondary">
                  {dailyTotals.protein.toFixed(1)}g
                </div>
                <div className="text-sm text-gray-600">Protein</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-700">
                  {dailyTotals.carbs.toFixed(1)}g
                </div>
                <div className="text-sm text-gray-600">Carbs</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-700">
                  {dailyTotals.fat.toFixed(1)}g
                </div>
                <div className="text-sm text-gray-600">Fat</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
