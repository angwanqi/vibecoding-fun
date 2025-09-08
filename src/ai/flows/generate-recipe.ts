'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating a recipe from a title.
 * @exports {
 *   generateRecipe: (input: GenerateRecipeInput) => Promise<GenerateRecipeOutput>;
 *   GenerateRecipeInput: z.infer<typeof GenerateRecipeInputSchema>;
 *   GenerateRecipeOutput: z.infer<typeof GenerateRecipeOutputSchema>;
 * }
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateRecipeInputSchema = z.object({
  title: z.string().describe('The title of the recipe to generate.'),
});

export type GenerateRecipeInput = z.infer<typeof GenerateRecipeInputSchema>;

const GenerateRecipeOutputSchema = z.object({
  name: z.string().describe('The name of the recipe.'),
  ingredients: z
    .array(z.object({ name: z.string() }))
    .describe('The list of ingredients for the recipe.'),
  instructions: z.string().describe('The cooking instructions for the recipe.'),
});

export type GenerateRecipeOutput = z.infer<typeof GenerateRecipeOutputSchema>;

const generateRecipePrompt = ai.definePrompt({
  name: 'generateRecipePrompt',
  input: { schema: GenerateRecipeInputSchema },
  output: { schema: GenerateRecipeOutputSchema },
  prompt: `
    You are a master chef. A user wants to cook a dish called "{{title}}".
    Generate a recipe for them.
    The recipe should include a list of ingredients and step-by-step instructions.
    Make sure the recipe name is the same as the requested title.
    Provide the output in the requested JSON format.
  `,
});

const generateRecipeFlow = ai.defineFlow(
  {
    name: 'generateRecipeFlow',
    inputSchema: GenerateRecipeInputSchema,
    outputSchema: GenerateRecipeOutputSchema,
  },
  async (input) => {
    const { output } = await generateRecipePrompt(input);
    return output!;
  }
);

export async function generateRecipe(
  input: GenerateRecipeInput
): Promise<GenerateRecipeOutput> {
  return generateRecipeFlow(input);
}
