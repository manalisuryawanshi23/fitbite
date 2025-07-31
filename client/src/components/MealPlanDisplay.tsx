import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import MealCard from "./MealCard";
import { Download, Share2, Printer } from "lucide-react";

interface MealPlanDisplayProps {
  mealPlan: any;
  meals: any[];
  onDownloadPDF?: () => void;
  onShare?: () => void;
  onPrint?: () => void;
  isDownloading?: boolean;
  isSharing?: boolean;
}

export default function MealPlanDisplay({ 
  mealPlan, 
  meals, 
  onDownloadPDF, 
  onShare, 
  onPrint,
  isDownloading = false,
  isSharing = false 
}: MealPlanDisplayProps) {
  const [selectedDay, setSelectedDay] = useState(1);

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
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">{mealPlan.title}</h2>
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
          
          {/* Plan Actions */}
          <div className="flex flex-wrap justify-center gap-4">
            <Button 
              onClick={onDownloadPDF}
              disabled={isDownloading}
              className="bg-fitbite-primary hover:bg-green-600 text-white"
            >
              {isDownloading ? (
                <div className="loading-spinner w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
              ) : (
                <Download className="w-4 h-4 mr-2" />
              )}
              Download PDF
            </Button>
            <Button 
              onClick={onShare}
              disabled={isSharing}
              className="bg-fitbite-secondary hover:bg-yellow-500 text-white"
            >
              {isSharing ? (
                <div className="loading-spinner w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
              ) : (
                <Share2 className="w-4 h-4 mr-2" />
              )}
              Share Plan
            </Button>
            <Button 
              onClick={onPrint}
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
    </section>
  );
}
