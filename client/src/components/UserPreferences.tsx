import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Lightbulb } from "lucide-react";

const cultures = [
  {
    id: "indian",
    title: "Indian",
    image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?ixlib=rb-4.0.3&w=400&h=300&fit=crop",
  },
  {
    id: "mediterranean",
    title: "Mediterranean", 
    image: "https://images.unsplash.com/photo-1544982503-9f984c14501a?ixlib=rb-4.0.3&w=400&h=300&fit=crop",
  },
  {
    id: "asian",
    title: "Asian",
    image: "https://images.unsplash.com/photo-1617093727343-374698b1b08d?ixlib=rb-4.0.3&w=400&h=300&fit=crop",
  },
  {
    id: "american",
    title: "American",
    image: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?ixlib=rb-4.0.3&w=400&h=300&fit=crop",
  },
];

const dietaryOptions = [
  "Vegetarian",
  "Vegan", 
  "Keto-Friendly",
  "Diabetic-Friendly",
];

interface UserPreferencesProps {
  selectedCulture?: string;
  selectedDietary?: string[];
  onCultureChange?: (culture: string) => void;
  onDietaryChange?: (dietary: string[]) => void;
}

export default function UserPreferences({ 
  selectedCulture, 
  selectedDietary = [],
  onCultureChange,
  onDietaryChange 
}: UserPreferencesProps) {
  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Personalize Your Experience</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Tell us about your cultural preferences and dietary needs
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            {/* Cultural Preferences */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Cultural Cuisine</h3>
              <div className="grid grid-cols-2 gap-4">
                {cultures.map((culture) => (
                  <div
                    key={culture.id}
                    className={`relative overflow-hidden rounded-xl card-hover cursor-pointer group ${
                      selectedCulture === culture.id ? 'ring-2 ring-fitbite-primary' : ''
                    }`}
                    onClick={() => onCultureChange?.(culture.id)}
                  >
                    <img 
                      src={culture.image} 
                      alt={`${culture.title} cuisine`} 
                      className="w-full h-32 object-cover group-hover:scale-105 transition-transform" 
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <span className="text-white font-semibold">{culture.title}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Dietary Preferences */}
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Dietary Preferences</h3>
              <div className="space-y-3">
                {dietaryOptions.map((option) => (
                  <label 
                    key={option}
                    className="flex items-center p-4 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors"
                  >
                    <Checkbox 
                      checked={selectedDietary.includes(option)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          onDietaryChange?.([...selectedDietary, option]);
                        } else {
                          onDietaryChange?.(selectedDietary.filter(item => item !== option));
                        }
                      }}
                      className="rounded border-gray-300 text-fitbite-primary focus:ring-fitbite-primary" 
                    />
                    <span className="ml-3 text-gray-700">{option}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* AI Generation Preview */}
          <div className="bg-gradient-to-br from-fitbite-accent to-green-100 rounded-2xl p-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-fitbite-primary rounded-full flex items-center justify-center mx-auto mb-4">
                <Lightbulb className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">AI-Powered Intelligence</h3>
              <p className="text-gray-700 mb-6">
                Our advanced AI analyzes your preferences, goals, and cultural background to create 
                the perfect meal plan just for you.
              </p>
              
              {/* AI Features */}
              <div className="space-y-3">
                <div className="flex items-center text-sm text-gray-600">
                  <svg className="w-4 h-4 text-fitbite-primary mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path>
                  </svg>
                  Nutritionally balanced macros
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <svg className="w-4 h-4 text-fitbite-primary mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path>
                  </svg>
                  Cultural authenticity maintained
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <svg className="w-4 h-4 text-fitbite-primary mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path>
                  </svg>
                  Adapts to your progress
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
