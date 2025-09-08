"use server";

import { generateRecipe } from "@/ai/flows/generate-recipe";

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
