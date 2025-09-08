"use server";

import { intelligentGroceryReminders, type IntelligentGroceryRemindersInput } from "@/ai/flows/intelligent-grocery-reminders";
import { generateRecipe } from "@/ai/flows/generate-recipe";
import { z } from "zod";

const InputSchema = z.object({
  plannedMeals: z.array(z.string()),
  expiringItems: z.array(z.string()),
  currentGroceryList: z.array(z.string()),
})

export async function getSuggestions(input: IntelligentGroceryRemindersInput) {
  const parsedInput = InputSchema.safeParse(input);
  
  if (!parsedInput.success) {
    return { success: false, error: 'Invalid input.' };
  }

  try {
    const result = await intelligentGroceryReminders(parsedInput.data);
    return { success: true, suggestions: result.suggestedItems };
  } catch (error) {
    console.error("Error getting suggestions:", error);
    return { success: false, error: "An unexpected error occurred while getting suggestions." };
  }
}

export async function generateRecipeAction(title: string) {
  if (!title) {
    return { success: false, error: "Title cannot be empty." };
  }

  try {
    const recipe = await generateRecipe({ title });
    return { success: true, recipe };
  } catch (error) {
    console.error("Error generating recipe:", error);
    return { success: false, error: "Failed to generate recipe." };
  }
}
