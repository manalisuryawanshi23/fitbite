import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, Scale, Target, Award } from "lucide-react";

interface ProgressTrackingProps {
  progressData?: {
    currentWeight?: number;
    goalWeight?: number;
    startWeight?: number;
    weightLoss?: number;
    streak?: number;
    mealsCompleted?: number;
    achievements?: string[];
  };
  onAddProgress?: () => void;
}

export default function ProgressTracking({ progressData, onAddProgress }: ProgressTrackingProps) {
  const {
    currentWeight = 0,
    goalWeight = 0,
    startWeight = 0,
    weightLoss = 0,
    streak = 0,
    mealsCompleted = 0,
    achievements = []
  } = progressData || {};

  const progressPercentage = startWeight > 0 && goalWeight > 0 
    ? Math.min(100, Math.max(0, ((startWeight - currentWeight) / (startWeight - goalWeight)) * 100))
    : 0;

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Track Your Progress</h2>
          <p className="text-xl text-gray-600">See how you're progressing towards your fitness goals</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Progress Stats */}
          <div className="space-y-6">
            {/* Weight Progress */}
            <Card className="hero-gradient text-white">
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold mb-4 flex items-center">
                  <Scale className="w-5 h-5 mr-2" />
                  Weight Progress
                </h3>
                <div className="flex items-end justify-between mb-4">
                  <div>
                    <div className="text-3xl font-bold">{currentWeight} kg</div>
                    <div className="text-green-100">Current Weight</div>
                  </div>
                  {weightLoss > 0 && (
                    <div className="text-right">
                      <div className="text-lg font-semibold">-{weightLoss} kg</div>
                      <div className="text-green-100">Lost so far</div>
                    </div>
                  )}
                </div>
                {progressPercentage > 0 && (
                  <>
                    <div className="w-full bg-white/20 rounded-full h-3">
                      <div 
                        className="bg-white h-3 rounded-full transition-all duration-300" 
                        style={{ width: `${progressPercentage}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-sm text-green-100 mt-2">
                      <span>{startWeight} kg</span>
                      <span>Target: {goalWeight} kg</span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Streak and Goals */}
            <div className="grid grid-cols-2 gap-4">
              <Card className="bg-fitbite-secondary text-white">
                <CardContent className="p-6 text-center">
                  <Award className="w-8 h-8 mx-auto mb-2" />
                  <div className="text-2xl font-bold mb-2">{streak}</div>
                  <div className="text-yellow-100">Day Streak</div>
                </CardContent>
              </Card>
              <Card className="bg-gray-800 text-white">
                <CardContent className="p-6 text-center">
                  <Target className="w-8 h-8 mx-auto mb-2" />
                  <div className="text-2xl font-bold mb-2">{mealsCompleted}</div>
                  <div className="text-gray-300">Meals Followed</div>
                </CardContent>
              </Card>
            </div>

            {/* Weekly Achievements */}
            <Card className="bg-gray-50">
              <CardHeader>
                <CardTitle>Recent Achievements</CardTitle>
              </CardHeader>
              <CardContent>
                {achievements.length > 0 ? (
                  <div className="space-y-3">
                    {achievements.map((achievement, index) => (
                      <div key={index} className="flex items-center">
                        <div className="w-8 h-8 bg-fitbite-primary rounded-full flex items-center justify-center mr-3">
                          <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path>
                          </svg>
                        </div>
                        <span className="text-gray-700">{achievement}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <Award className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600">No achievements yet</p>
                    <p className="text-gray-500 text-sm">Keep following your meal plan!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Progress Chart Placeholder */}
          <div className="bg-gray-50 rounded-2xl p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2" />
              Weight Trend
            </h3>
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&w=600&h=400&fit=crop" 
                alt="Fitness progress tracking" 
                className="w-full h-64 object-cover rounded-xl" 
              />
              <div className="absolute inset-0 bg-black/60 rounded-xl flex items-center justify-center">
                <div className="text-center text-white">
                  <TrendingUp className="w-12 h-12 mx-auto mb-3" />
                  <p className="text-lg font-semibold">Interactive Chart</p>
                  <p className="text-sm opacity-75">Track your progress over time</p>
                  {onAddProgress && (
                    <Button 
                      onClick={onAddProgress}
                      className="mt-4 bg-fitbite-primary hover:bg-green-600"
                    >
                      Add Progress Entry
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
