import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, Users, Award, Zap, ChefHat, Target } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <div className="w-8 h-8 bg-fitbite-primary rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">F</span>
                </div>
                <span className="ml-2 text-xl font-bold text-gray-900">FitBite</span>
              </div>
            </div>
            
            <Button onClick={handleLogin} className="bg-fitbite-primary hover:bg-green-600 text-white">
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-gradient py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl sm:text-6xl font-bold text-white mb-6 fade-in">
            Your AI-Powered <span className="text-fitbite-secondary">Nutrition</span> Journey
          </h1>
          <p className="text-xl text-green-100 mb-8 max-w-2xl mx-auto fade-in">
            Get personalized 7-day meal plans tailored to your culture, goals, and dietary preferences. 
            Powered by advanced AI technology.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button 
              onClick={handleLogin}
              size="lg" 
              className="bg-fitbite-secondary hover:bg-yellow-500 text-white px-8 py-4 text-lg"
            >
              Start Your Journey
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="border-white text-white hover:bg-white hover:text-green-600 px-8 py-4 text-lg"
            >
              Learn More
            </Button>
          </div>

          {/* Feature highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-6 text-white card-hover">
              <ChefHat className="w-8 h-8 text-fitbite-secondary mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Cultural Cuisines</h3>
              <p className="text-sm text-green-100">Authentic meals from Indian, Asian, Mediterranean, and American cultures</p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-6 text-white card-hover">
              <Target className="w-8 h-8 text-fitbite-secondary mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Goal-Oriented</h3>
              <p className="text-sm text-green-100">Personalized plans for weight loss, gain, or maintenance</p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-6 text-white card-hover">
              <Zap className="w-8 h-8 text-fitbite-secondary mx-auto mb-3" />
              <h3 className="font-semibold mb-2">AI-Powered</h3>
              <p className="text-sm text-green-100">Advanced algorithms create optimal meal combinations</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose FitBite?</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Discover the features that make FitBite the perfect companion for your nutrition journey
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="card-hover">
              <CardContent className="p-6">
                <Heart className="w-12 h-12 text-fitbite-primary mb-4" />
                <h3 className="text-xl font-semibold mb-3">Personalized Plans</h3>
                <p className="text-gray-600">
                  AI-generated meal plans based on your fitness goals, cultural preferences, and dietary restrictions.
                </p>
              </CardContent>
            </Card>

            <Card className="card-hover">
              <CardContent className="p-6">
                <Users className="w-12 h-12 text-fitbite-primary mb-4" />
                <h3 className="text-xl font-semibold mb-3">Cultural Diversity</h3>
                <p className="text-gray-600">
                  Enjoy authentic cuisines from around the world while staying true to your nutrition goals.
                </p>
              </CardContent>
            </Card>

            <Card className="card-hover">
              <CardContent className="p-6">
                <Award className="w-12 h-12 text-fitbite-primary mb-4" />
                <h3 className="text-xl font-semibold mb-3">Progress Tracking</h3>
                <p className="text-gray-600">
                  Monitor your weight, track your meals, and celebrate your achievements with detailed analytics.
                </p>
              </CardContent>
            </Card>

            <Card className="card-hover">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-fitbite-primary rounded-lg flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-3">PDF Export</h3>
                <p className="text-gray-600">
                  Download beautifully formatted meal plans as PDFs for easy printing and offline access.
                </p>
              </CardContent>
            </Card>

            <Card className="card-hover">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-fitbite-primary rounded-lg flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-3">Easy Sharing</h3>
                <p className="text-gray-600">
                  Share your meal plans with friends, family, or your nutritionist with secure sharing links.
                </p>
              </CardContent>
            </Card>

            <Card className="card-hover">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-fitbite-primary rounded-lg flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-3">Detailed Analytics</h3>
                <p className="text-gray-600">
                  Get insights into your nutrition with detailed calorie, macro, and micronutrient breakdowns.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-fitbite-accent">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Ready to Transform Your Nutrition?</h2>
          <p className="text-xl text-gray-700 mb-8">
            Join thousands of users who have already improved their health with FitBite's AI-powered meal planning.
          </p>
          <Button 
            onClick={handleLogin}
            size="lg" 
            className="bg-fitbite-primary hover:bg-green-600 text-white px-12 py-4 text-lg"
          >
            Start Your Free Journey
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center mb-4">
                <div className="w-8 h-8 bg-fitbite-primary rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">F</span>
                </div>
                <span className="ml-2 text-xl font-bold">FitBite</span>
              </div>
              <p className="text-gray-400 mb-4">
                AI-powered nutrition planning for a healthier you. Get personalized meal plans that respect your culture and dietary preferences.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Features</h3>
              <ul className="space-y-2 text-gray-400">
                <li>AI Meal Planning</li>
                <li>Cultural Cuisines</li>
                <li>Progress Tracking</li>
                <li>PDF Download</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-gray-400">
                <li>Help Center</li>
                <li>Contact Us</li>
                <li>Privacy Policy</li>
                <li>Terms of Service</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 FitBite. All rights reserved. Made with ❤️ for healthier living.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
