import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Users } from "lucide-react";
import type { Meal } from "@shared/schema";

interface MealCardProps {
  meal: Meal;
}

export default function MealCard({ meal }: MealCardProps) {
  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">{meal.name}</CardTitle>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="secondary" className="capitalize">
                {meal.mealType}
              </Badge>
              {meal.suggestedTime && (
                <div className="flex items-center text-sm text-gray-500">
                  <Clock className="w-4 h-4 mr-1" />
                  {meal.suggestedTime}
                </div>
              )}
            </div>
          </div>
          {meal.calories && (
            <div className="text-right">
              <div className="text-lg font-semibold text-fitbite-primary">
                {meal.calories}
              </div>
              <div className="text-xs text-gray-500">calories</div>
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        {meal.description && (
          <p className="text-gray-600 text-sm mb-3">{meal.description}</p>
        )}
        
        {/* Nutritional Information */}
        {(meal.protein || meal.carbs || meal.fat) && (
          <div className="grid grid-cols-3 gap-2 mb-3 text-xs">
            {meal.protein && (
              <div className="text-center bg-blue-50 rounded p-1">
                <div className="font-medium text-blue-700">{meal.protein}g</div>
                <div className="text-blue-600">Protein</div>
              </div>
            )}
            {meal.carbs && (
              <div className="text-center bg-green-50 rounded p-1">
                <div className="font-medium text-green-700">{meal.carbs}g</div>
                <div className="text-green-600">Carbs</div>
              </div>
            )}
            {meal.fat && (
              <div className="text-center bg-yellow-50 rounded p-1">
                <div className="font-medium text-yellow-700">{meal.fat}g</div>
                <div className="text-yellow-600">Fat</div>
              </div>
            )}
          </div>
        )}
        
        {/* Ingredients */}
        {meal.ingredients && meal.ingredients.length > 0 && (
          <div className="mb-3">
            <h4 className="font-medium text-sm mb-2">Ingredients:</h4>
            <ul className="text-xs text-gray-600 space-y-1">
              {meal.ingredients.slice(0, 3).map((ingredient, index) => (
                <li key={index} className="flex items-start">
                  <span className="w-1 h-1 bg-fitbite-primary rounded-full mt-2 mr-2 flex-shrink-0"></span>
                  {ingredient}
                </li>
              ))}
              {meal.ingredients.length > 3 && (
                <li className="text-gray-500">
                  +{meal.ingredients.length - 3} more ingredients
                </li>
              )}
            </ul>
          </div>
        )}
        
        {/* Cooking Instructions Preview */}
        {meal.instructions && meal.instructions.length > 0 && (
          <div>
            <h4 className="font-medium text-sm mb-2">Instructions:</h4>
            <p className="text-xs text-gray-600">
              {meal.instructions[0]}
              {meal.instructions.length > 1 && (
                <span className="text-gray-500">
                  {" "}...and {meal.instructions.length - 1} more steps
                </span>
              )}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}