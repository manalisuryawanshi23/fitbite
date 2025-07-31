import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Sparkles, Target, Heart, TrendingUp } from "lucide-react";
import { useLocation } from "wouter";

const formSchema = z.object({
  fitnessGoal: z.enum(["weight_loss", "weight_gain", "maintenance"]),
  culture: z.enum(["indian", "mediterranean", "asian", "american"]),
  dietaryPreferences: z.array(z.string()).default([]),
  currentWeight: z.string().optional(),
  goalWeight: z.string().optional(),
  age: z.string().optional(),
  height: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

const fitnessGoals = [
  {
    id: "weight_loss" as const,
    title: "Weight Loss",
    description: "Sustainable calorie deficit plans",
    icon: TrendingUp,
    color: "bg-red-500",
  },
  {
    id: "weight_gain" as const,
    title: "Weight Gain",
    description: "Healthy muscle building nutrition",
    icon: Target,
    color: "bg-blue-500",
  },
  {
    id: "maintenance" as const,
    title: "Maintenance",
    description: "Balanced healthy lifestyle",
    icon: Heart,
    color: "bg-fitbite-primary",
  },
];

const cultures = [
  {
    id: "indian" as const,
    title: "Indian",
    image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?ixlib=rb-4.0.3&w=400&h=300&fit=crop",
  },
  {
    id: "mediterranean" as const,
    title: "Mediterranean",
    image: "https://images.unsplash.com/photo-1544982503-9f984c14501a?ixlib=rb-4.0.3&w=400&h=300&fit=crop",
  },
  {
    id: "asian" as const,
    title: "Asian",
    image: "https://images.unsplash.com/photo-1617093727343-374698b1b08d?ixlib=rb-4.0.3&w=400&h=300&fit=crop",
  },
  {
    id: "american" as const,
    title: "American",
    image: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?ixlib=rb-4.0.3&w=400&h=300&fit=crop",
  },
];

const dietaryOptions = [
  "Vegetarian",
  "Vegan",
  "Keto-Friendly",
  "Diabetic-Friendly",
  "Gluten-Free",
  "Low-Sodium",
];

export default function MealPlanGenerator() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fitnessGoal: "weight_loss",
      culture: "indian",
      dietaryPreferences: [],
      currentWeight: "",
      goalWeight: "",
      age: "",
      height: "",
    },
  });

  const generateMealPlan = useMutation({
    mutationFn: async (data: FormData) => {
      const payload = {
        ...data,
        currentWeight: data.currentWeight ? parseFloat(data.currentWeight) : undefined,
        goalWeight: data.goalWeight ? parseFloat(data.goalWeight) : undefined,
        age: data.age ? parseInt(data.age) : undefined,
        height: data.height ? parseFloat(data.height) : undefined,
      };

      const response = await apiRequest("POST", "/api/meal-plans/generate", payload);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Meal Plan Generated!",
        description: "Your personalized 7-day meal plan is ready.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/meal-plans/active"] });
      setLocation(`/meal-plan/${data.mealPlan.id}`);
    },
    onError: (error: any) => {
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

      // Handle OpenAI quota exceeded error specifically
      if (error.message.includes('402:') || error.message.includes('quota exceeded')) {
        toast({
          title: "OpenAI Credits Required",
          description: "Your OpenAI account needs credits to generate meal plans. Please visit platform.openai.com/account/billing to add credits.",
          variant: "destructive",
        });
        return;
      }

      // Handle other OpenAI API errors
      if (error.message.includes('Invalid OpenAI API key')) {
        toast({
          title: "API Configuration Error",
          description: "There's an issue with the OpenAI API key configuration. Please contact support.",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Generation Failed",
        description: error.message || "Failed to generate meal plan. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormData) => {
    generateMealPlan.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-fitbite-primary rounded-full flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Generate Your AI Meal Plan
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-4">
            Tell us about your goals and preferences, and we'll create a personalized 7-day meal plan just for you.
          </p>
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 max-w-2xl mx-auto">
            <p className="text-sm text-amber-800">
              <strong>Note:</strong> AI meal plan generation requires OpenAI credits. If you see a quota error, please add credits at{" "}
              <a href="https://platform.openai.com/account/billing" target="_blank" rel="noopener noreferrer" className="underline hover:no-underline">
                platform.openai.com/account/billing
              </a>
            </p>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {/* Fitness Goal Selection */}
            <Card>
              <CardHeader>
                <CardTitle>What's Your Fitness Goal?</CardTitle>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="fitnessGoal"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {fitnessGoals.map((goal) => {
                            const Icon = goal.icon;
                            return (
                              <div
                                key={goal.id}
                                className={`relative cursor-pointer rounded-xl p-6 border-2 transition-all ${
                                  field.value === goal.id
                                    ? "border-fitbite-primary bg-fitbite-accent"
                                    : "border-gray-200 hover:border-gray-300"
                                }`}
                                onClick={() => field.onChange(goal.id)}
                              >
                                <div className={`w-12 h-12 ${goal.color} rounded-full flex items-center justify-center mx-auto mb-3`}>
                                  <Icon className="w-6 h-6 text-white" />
                                </div>
                                <h3 className="font-semibold text-center mb-2">{goal.title}</h3>
                                <p className="text-sm text-gray-600 text-center">{goal.description}</p>
                              </div>
                            );
                          })}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Cultural Cuisine Selection */}
            <Card>
              <CardHeader>
                <CardTitle>Choose Your Preferred Cuisine</CardTitle>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="culture"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {cultures.map((culture) => (
                            <div
                              key={culture.id}
                              className={`relative cursor-pointer rounded-xl overflow-hidden border-2 transition-all ${
                                field.value === culture.id
                                  ? "border-fitbite-primary ring-2 ring-fitbite-primary ring-opacity-50"
                                  : "border-gray-200 hover:border-gray-300"
                              }`}
                              onClick={() => field.onChange(culture.id)}
                            >
                              <img 
                                src={culture.image} 
                                alt={culture.title}
                                className="w-full h-32 object-cover"
                              />
                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                <span className="text-white font-semibold">{culture.title}</span>
                              </div>
                              {field.value === culture.id && (
                                <div className="absolute top-2 right-2 w-6 h-6 bg-fitbite-primary rounded-full flex items-center justify-center">
                                  <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                  </svg>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Dietary Preferences */}
            <Card>
              <CardHeader>
                <CardTitle>Dietary Preferences (Optional)</CardTitle>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="dietaryPreferences"
                  render={() => (
                    <FormItem>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {dietaryOptions.map((option) => (
                          <FormField
                            key={option}
                            control={form.control}
                            name="dietaryPreferences"
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(option)}
                                    onCheckedChange={(checked) => {
                                      const updatedValue = checked
                                        ? [...(field.value || []), option]
                                        : (field.value || []).filter((value) => value !== option);
                                      field.onChange(updatedValue);
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="font-normal cursor-pointer">
                                  {option}
                                </FormLabel>
                              </FormItem>
                            )}
                          />
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Personal Information */}
            <Card>
              <CardHeader>
                <CardTitle>Personal Information (Optional)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="currentWeight"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Current Weight (kg)</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="70" 
                            type="number" 
                            step="0.1"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="goalWeight"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Goal Weight (kg)</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="65" 
                            type="number" 
                            step="0.1"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="age"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Age</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="25" 
                            type="number"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="height"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Height (cm)</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="170" 
                            type="number" 
                            step="0.1"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Submit Button */}
            <div className="text-center">
              <Button 
                type="submit" 
                size="lg"
                disabled={generateMealPlan.isPending}
                className="bg-fitbite-primary hover:bg-green-600 text-white px-12 py-4 text-lg"
              >
                {generateMealPlan.isPending ? (
                  <>
                    <div className="loading-spinner w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                    Generating Your Plan...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Generate My AI Meal Plan
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
