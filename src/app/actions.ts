"use server";

import { intelligentGroceryReminders, type IntelligentGroceryRemindersInput } from "@/ai/flows/intelligent-grocery-reminders";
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
