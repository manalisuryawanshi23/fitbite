import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/Navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { TrendingUp, Plus, Scale, Target, Award, Calendar } from "lucide-react";
import type { UserProfile, ProgressEntry } from "@shared/schema";

const progressFormSchema = z.object({
  weight: z.string().min(1, "Weight is required"),
  notes: z.string().optional(),
});

type ProgressFormData = z.infer<typeof progressFormSchema>;

export default function Progress() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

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

  const form = useForm<ProgressFormData>({
    resolver: zodResolver(progressFormSchema),
    defaultValues: {
      weight: "",
      notes: "",
    },
  });

  // Fetch user profile
  const { data: profile, error: profileError } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
    retry: false,
    enabled: isAuthenticated,
  });

  // Fetch progress entries
  const { data: progressEntries, isLoading: isLoadingProgress, error: progressError } = useQuery<ProgressEntry[]>({
    queryKey: ["/api/progress"],
    retry: false,
    enabled: isAuthenticated,
  });

  // Handle errors with useEffect
  useEffect(() => {
    if (profileError && isUnauthorizedError(profileError as Error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
    if (progressError && isUnauthorizedError(progressError as Error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [profileError, progressError, toast]);

  // Add progress entry mutation
  const addProgress = useMutation({
    mutationFn: async (data: ProgressFormData) => {
      const response = await apiRequest("POST", "/api/progress", {
        weight: parseFloat(data.weight),
        notes: data.notes,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Progress Added",
        description: "Your progress entry has been saved successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/progress"] });
      setIsDialogOpen(false);
      form.reset();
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
        title: "Error",
        description: "Failed to save progress. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ProgressFormData) => {
    addProgress.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="loading-spinner w-8 h-8 border-4 border-fitbite-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  // Calculate progress stats
  const latestEntry = progressEntries && progressEntries.length > 0 ? progressEntries[0] : null;
  const oldestEntry = progressEntries && progressEntries.length > 0 ? progressEntries[progressEntries.length - 1] : null;
  const weightChange = latestEntry && oldestEntry && progressEntries && progressEntries.length > 1 && latestEntry.weight && oldestEntry.weight
    ? parseFloat(latestEntry.weight) - parseFloat(oldestEntry.weight)
    : 0;

  const progressTowardsGoal = profile?.goalWeight && latestEntry && latestEntry.weight
    ? Math.abs(parseFloat(latestEntry.weight) - parseFloat(profile.goalWeight))
    : null;

  const streak = progressEntries ? progressEntries.length : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-6xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Progress Tracking</h1>
            <p className="text-gray-600">Monitor your journey towards your fitness goals</p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-fitbite-primary hover:bg-green-600 text-white">
                <Plus className="w-4 h-4 mr-2" />
                Add Progress
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Progress Entry</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="weight"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Weight (kg)</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="70.5" 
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
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notes (Optional)</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="How are you feeling? Any observations?"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button 
                    type="submit" 
                    disabled={addProgress.isPending}
                    className="w-full bg-fitbite-primary hover:bg-green-600"
                  >
                    {addProgress.isPending ? (
                      <>
                        <div className="loading-spinner w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                        Saving...
                      </>
                    ) : (
                      "Save Progress"
                    )}
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Progress Stats */}
          <div className="lg:col-span-2 space-y-6">
            {/* Weight Progress Card */}
            {latestEntry && (
              <Card className="hero-gradient text-white">
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold mb-4 flex items-center">
                    <Scale className="w-5 h-5 mr-2" />
                    Current Weight
                  </h3>
                  <div className="flex items-end justify-between mb-4">
                    <div>
                      <div className="text-3xl font-bold">{latestEntry.weight} kg</div>
                      <div className="text-green-100">Latest Entry</div>
                    </div>
                    {weightChange !== 0 && (
                      <div className="text-right">
                        <div className={`text-lg font-semibold ${weightChange > 0 ? 'text-red-200' : 'text-green-200'}`}>
                          {weightChange > 0 ? '+' : ''}{weightChange.toFixed(1)} kg
                        </div>
                        <div className="text-green-100">Total Change</div>
                      </div>
                    )}
                  </div>
                  
                  {/* Progress towards goal */}
                  {profile?.goalWeight && (
                    <div className="mt-4">
                      <div className="flex justify-between text-sm text-green-100 mb-2">
                        <span>Goal: {profile.goalWeight} kg</span>
                        {progressTowardsGoal && (
                          <span>{progressTowardsGoal.toFixed(1)} kg to go</span>
                        )}
                      </div>
                      {progressTowardsGoal && (
                        <div className="w-full bg-white/20 rounded-full h-3">
                          <div 
                            className="bg-white h-3 rounded-full transition-all duration-300" 
                            style={{ 
                              width: `${Math.min(100, Math.max(0, (1 - progressTowardsGoal / Math.abs(parseFloat(profile.currentWeight || '0') - parseFloat(profile.goalWeight))) * 100))}%` 
                            }}
                          ></div>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Achievements */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="bg-fitbite-secondary text-white">
                <CardContent className="p-6 text-center">
                  <Calendar className="w-8 h-8 mx-auto mb-2" />
                  <div className="text-2xl font-bold mb-1">{streak}</div>
                  <div className="text-yellow-100 text-sm">Entries Logged</div>
                </CardContent>
              </Card>

              <Card className="bg-gray-800 text-white">
                <CardContent className="p-6 text-center">
                  <TrendingUp className="w-8 h-8 mx-auto mb-2" />
                  <div className="text-2xl font-bold mb-1">
                    {progressEntries ? progressEntries.length > 1 ? 'Yes' : 'No' : 'No'}
                  </div>
                  <div className="text-gray-300 text-sm">Tracking Active</div>
                </CardContent>
              </Card>

              <Card className="bg-purple-500 text-white">
                <CardContent className="p-6 text-center">
                  <Award className="w-8 h-8 mx-auto mb-2" />
                  <div className="text-2xl font-bold mb-1">
                    {profile && latestEntry && profile.goalWeight && latestEntry.weight
                      ? Math.abs(parseFloat(latestEntry.weight) - parseFloat(profile.goalWeight)) < 1 ? 'Achieved' : 'In Progress'
                      : 'Set Goal'
                    }
                  </div>
                  <div className="text-purple-100 text-sm">Goal Status</div>
                </CardContent>
              </Card>
            </div>

            {/* Progress Chart Placeholder */}
            <Card>
              <CardHeader>
                <CardTitle>Weight Trend</CardTitle>
              </CardHeader>
              <CardContent>
                {progressEntries && progressEntries.length > 1 ? (
                  <div className="relative">
                    <img 
                      src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&w=600&h=400&fit=crop" 
                      alt="Fitness progress tracking" 
                      className="w-full h-64 object-cover rounded-xl" 
                    />
                    <div className="absolute inset-0 bg-black/60 rounded-xl flex items-center justify-center">
                      <div className="text-center text-white">
                        <TrendingUp className="w-12 h-12 mx-auto mb-3" />
                        <p className="text-lg font-semibold">Progress Chart</p>
                        <p className="text-sm opacity-75">Interactive chart would display here</p>
                        <div className="mt-4 text-sm">
                          <div>Latest: {latestEntry?.weight} kg</div>
                          {weightChange !== 0 && (
                            <div className={weightChange > 0 ? 'text-red-300' : 'text-green-300'}>
                              Change: {weightChange > 0 ? '+' : ''}{weightChange.toFixed(1)} kg
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Progress Data</h3>
                    <p className="text-gray-600 mb-4">Add multiple entries to see your progress trend</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Profile Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="w-5 h-5 mr-2 text-fitbite-primary" />
                  Your Goals
                </CardTitle>
              </CardHeader>
              <CardContent>
                {profile ? (
                  <div className="space-y-3">
                    <div>
                      <span className="text-sm text-gray-600">Fitness Goal</span>
                      <div className="font-medium">
                        {profile.fitnessGoal?.replace('_', ' ').toUpperCase() || 'Not set'}
                      </div>
                    </div>
                    {profile.currentWeight && (
                      <div>
                        <span className="text-sm text-gray-600">Starting Weight</span>
                        <div className="font-medium">{profile.currentWeight} kg</div>
                      </div>
                    )}
                    {profile.goalWeight && (
                      <div>
                        <span className="text-sm text-gray-600">Goal Weight</span>
                        <div className="font-medium">{profile.goalWeight} kg</div>
                      </div>
                    )}
                    {profile.height && (
                      <div>
                        <span className="text-sm text-gray-600">Height</span>
                        <div className="font-medium">{profile.height} cm</div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-gray-600">Complete your profile to track progress</p>
                )}
              </CardContent>
            </Card>

            {/* Recent Entries */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Entries</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoadingProgress ? (
                  <div className="flex justify-center py-4">
                    <div className="loading-spinner w-5 h-5 border-4 border-fitbite-primary border-t-transparent rounded-full"></div>
                  </div>
                ) : progressEntries && progressEntries.length > 0 ? (
                  <div className="space-y-3">
                    {progressEntries.slice(0, 5).map((entry: any) => (
                      <div key={entry.id} className="flex justify-between items-start border-b border-gray-100 pb-2">
                        <div>
                          <div className="font-medium">{entry.weight} kg</div>
                          <div className="text-sm text-gray-600">
                            {new Date(entry.recordedAt).toLocaleDateString()}
                          </div>
                          {entry.notes && (
                            <div className="text-xs text-gray-500 mt-1">{entry.notes}</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <Scale className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600">No entries yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
