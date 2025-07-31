import { Button } from "@/components/ui/button";
import { Target, TrendingUp, Heart } from "lucide-react";
import { Link } from "wouter";

const goals = [
  {
    id: "weight_loss",
    title: "Weight Loss",
    description: "Sustainable calorie deficit plans",
    icon: TrendingUp,
  },
  {
    id: "weight_gain", 
    title: "Weight Gain",
    description: "Healthy muscle building nutrition",
    icon: Target,
  },
  {
    id: "maintenance",
    title: "Maintenance", 
    description: "Balanced healthy lifestyle",
    icon: Heart,
  },
];

export default function HeroSection() {
  return (
    <section className="hero-gradient py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4 fade-in">
          Your AI-Powered <span className="text-fitbite-secondary">Nutrition</span> Journey
        </h1>
        <p className="text-xl text-green-100 mb-8 max-w-2xl mx-auto fade-in">
          Get personalized 7-day meal plans tailored to your culture, goals, and dietary preferences
        </p>
        
        {/* Quick Goal Selection */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto mb-8">
          {goals.map((goal) => {
            const Icon = goal.icon;
            return (
              <div
                key={goal.id}
                className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-6 text-white card-hover group cursor-pointer"
              >
                <div className="w-12 h-12 bg-fitbite-secondary rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold mb-2">{goal.title}</h3>
                <p className="text-sm text-green-100">{goal.description}</p>
              </div>
            );
          })}
        </div>

        <Button 
          asChild
          size="lg"
          className="bg-fitbite-secondary hover:bg-yellow-500 text-white px-8 py-4 text-lg"
        >
          <Link href="/generate">
            Generate My AI Meal Plan
          </Link>
        </Button>
      </div>
    </section>
  );
}
