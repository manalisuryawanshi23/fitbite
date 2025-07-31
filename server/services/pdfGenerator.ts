import PDFDocument from 'pdfkit';
import { MealPlan, Meal } from '@shared/schema';

export interface MealPlanPDFData {
  mealPlan: MealPlan;
  meals: Meal[];
  userName?: string;
}

export function generateMealPlanPDF(data: MealPlanPDFData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const chunks: Buffer[] = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Header
      doc.fontSize(24).font('Helvetica-Bold')
         .fillColor('#10B981')
         .text('FitBite', 50, 50);

      doc.fontSize(20).font('Helvetica-Bold')
         .fillColor('#374151')
         .text(data.mealPlan.title, 50, 100);

      // User info and plan details
      let yPos = 140;
      doc.fontSize(12).font('Helvetica')
         .fillColor('#6B7280');

      if (data.userName) {
        doc.text(`Prepared for: ${data.userName}`, 50, yPos);
        yPos += 20;
      }

      doc.text(`Goal: ${data.mealPlan.fitnessGoal.replace('_', ' ').toUpperCase()}`, 50, yPos);
      yPos += 15;
      doc.text(`Cuisine: ${data.mealPlan.culture.toUpperCase()}`, 50, yPos);
      yPos += 15;
      
      if (data.mealPlan.dietaryPreferences.length > 0) {
        doc.text(`Dietary Preferences: ${data.mealPlan.dietaryPreferences.join(', ')}`, 50, yPos);
        yPos += 15;
      }

      doc.text(`Generated: ${data.mealPlan.createdAt?.toLocaleDateString()}`, 50, yPos);
      yPos += 30;

      // Group meals by day
      const mealsByDay = data.meals.reduce((acc, meal) => {
        if (!acc[meal.day]) acc[meal.day] = [];
        acc[meal.day].push(meal);
        return acc;
      }, {} as Record<number, Meal[]>);

      // Generate content for each day
      for (let day = 1; day <= 7; day++) {
        const dayMeals = mealsByDay[day] || [];
        
        // Check if we need a new page
        if (yPos > 650) {
          doc.addPage();
          yPos = 50;
        }

        // Day header
        doc.fontSize(16).font('Helvetica-Bold')
           .fillColor('#10B981')
           .text(`Day ${day}`, 50, yPos);
        yPos += 25;

        // Calculate daily totals
        const dailyCalories = dayMeals.reduce((sum, meal) => sum + (meal.calories || 0), 0);
        const dailyProtein = dayMeals.reduce((sum, meal) => sum + (parseFloat(meal.protein?.toString() || '0')), 0);

        doc.fontSize(10).font('Helvetica')
           .fillColor('#6B7280')
           .text(`Daily Total: ${dailyCalories} cal, ${dailyProtein.toFixed(1)}g protein`, 50, yPos);
        yPos += 20;

        // Meals for this day
        const mealOrder = ['breakfast', 'lunch', 'snack', 'dinner'];
        mealOrder.forEach(mealType => {
          const meal = dayMeals.find(m => m.mealType === mealType);
          if (!meal) return;

          // Check page space
          if (yPos > 600) {
            doc.addPage();
            yPos = 50;
          }

          // Meal header
          doc.fontSize(14).font('Helvetica-Bold')
             .fillColor('#374151')
             .text(`${mealType.toUpperCase()} - ${meal.suggestedTime || ''}`, 50, yPos);
          yPos += 20;

          // Meal name
          doc.fontSize(12).font('Helvetica-Bold')
             .fillColor('#111827')
             .text(meal.name, 50, yPos);
          yPos += 15;

          // Description
          if (meal.description) {
            const descriptionLines = doc.widthOfString(meal.description) > 450 
              ? meal.description.match(/.{1,80}(\s|$)/g) || [meal.description]
              : [meal.description];
            
            doc.fontSize(10).font('Helvetica')
               .fillColor('#6B7280');
            
            descriptionLines.forEach(line => {
              doc.text(line.trim(), 50, yPos);
              yPos += 12;
            });
          }
          yPos += 5;

          // Nutrition info
          doc.fontSize(10).font('Helvetica')
             .fillColor('#374151')
             .text(`${meal.calories || 0} cal | ${meal.protein || 0}g protein | ${meal.carbs || 0}g carbs | ${meal.fat || 0}g fat`, 50, yPos);
          yPos += 15;

          // Ingredients
          if (meal.ingredients && meal.ingredients.length > 0) {
            doc.fontSize(10).font('Helvetica-Bold')
               .fillColor('#374151')
               .text('Ingredients:', 50, yPos);
            yPos += 12;

            meal.ingredients.forEach(ingredient => {
              doc.fontSize(9).font('Helvetica')
                 .fillColor('#6B7280')
                 .text(`• ${ingredient}`, 60, yPos);
              yPos += 10;
            });
            yPos += 5;
          }

          // Instructions
          if (meal.instructions && meal.instructions.length > 0) {
            doc.fontSize(10).font('Helvetica-Bold')
               .fillColor('#374151')
               .text('Instructions:', 50, yPos);
            yPos += 12;

            meal.instructions.forEach((instruction, index) => {
              const instructionText = `${index + 1}. ${instruction}`;
              const lines = doc.widthOfString(instructionText) > 430
                ? instructionText.match(/.{1,75}(\s|$)/g) || [instructionText]
                : [instructionText];

              doc.fontSize(9).font('Helvetica')
                 .fillColor('#6B7280');
              
              lines.forEach((line, lineIndex) => {
                doc.text(lineIndex === 0 ? line.trim() : `   ${line.trim()}`, 60, yPos);
                yPos += 10;
              });
            });
          }
          yPos += 15;
        });

        yPos += 10; // Space between days
      }

      // Footer
      const totalPages = doc.bufferedPageRange().count;
      for (let i = 0; i < totalPages; i++) {
        doc.switchToPage(i);
        doc.fontSize(8).font('Helvetica')
           .fillColor('#9CA3AF')
           .text(`Generated by FitBite • Page ${i + 1} of ${totalPages}`, 
                  50, doc.page.height - 30, { align: 'center', width: doc.page.width - 100 });
      }

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}
