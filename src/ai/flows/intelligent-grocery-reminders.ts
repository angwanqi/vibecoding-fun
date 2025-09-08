'use server';

/**
 * @fileOverview This file defines a Genkit flow for providing intelligent grocery reminders.
 *
 * The flow suggests items to add to the grocery list based on the user's planned meals for the week
 * and items that may be expiring soon. This helps users efficiently manage their shopping and reduce food waste.
 *
 * @exports {
 *   intelligentGroceryReminders: (input: IntelligentGroceryRemindersInput) => Promise<IntelligentGroceryRemindersOutput>;
 *   IntelligentGroceryRemindersInput: z.infer<typeof IntelligentGroceryRemindersInputSchema>;
 *   IntelligentGroceryRemindersOutput: z.infer<typeof IntelligentGroceryRemindersOutputSchema>;
 * }
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

/**
 * Input schema for the intelligent grocery reminders flow.
 */
const IntelligentGroceryRemindersInputSchema = z.object({
  plannedMeals: z
    .array(z.string())
    .describe('A list of meals planned for the week.'),
  expiringItems: z
    .array(z.string())
    .describe('A list of items that are expiring soon.'),
  currentGroceryList: z
    .array(z.string())
    .optional()
    .describe('The current grocery list.'),
});

export type IntelligentGroceryRemindersInput = z.infer<
  typeof IntelligentGroceryRemindersInputSchema
>;

/**
 * Output schema for the intelligent grocery reminders flow.
 */
const IntelligentGroceryRemindersOutputSchema = z.object({
  suggestedItems: z
    .array(z.string())
    .describe(
      'A list of suggested items to add to the grocery list based on planned meals and expiring items.'
    ),
});

export type IntelligentGroceryRemindersOutput = z.infer<
  typeof IntelligentGroceryRemindersOutputSchema
>;

/**
 * Flow definition for intelligent grocery reminders.
 */
const intelligentGroceryRemindersFlow = ai.defineFlow(
  {
    name: 'intelligentGroceryRemindersFlow',
    inputSchema: IntelligentGroceryRemindersInputSchema,
    outputSchema: IntelligentGroceryRemindersOutputSchema,
  },
  async input => {
    const {output} = await intelligentGroceryRemindersPrompt(input);
    return output!;
  }
);

/**
 * Prompt definition for intelligent grocery reminders.
 */
const intelligentGroceryRemindersPrompt = ai.definePrompt({
  name: 'intelligentGroceryRemindersPrompt',
  input: {schema: IntelligentGroceryRemindersInputSchema},
  output: {schema: IntelligentGroceryRemindersOutputSchema},
  prompt: `You are a helpful assistant that suggests items to add to a grocery list.

  Consider the user's planned meals for the week and items that are expiring soon.
  Take into account the current grocery list, and do not suggest duplicates.
  
  Planned Meals: {{#each plannedMeals}}{{{this}}}\n{{/each}}
  Expiring Items: {{#each expiringItems}}{{{this}}}\n{{/each}}
  Current Grocery List: {{#each currentGroceryList}}{{{this}}}\n{{/each}}
  
  Suggest items to add to the grocery list so that the user can prepare their planned meals and avoid food waste.
  Ensure that the items you suggest are relevant to the planned meals and expiring items.
  Return only a list of grocery items, do not include any extra explanation.
  `,
});

/**
 * Wrapper function for the intelligent grocery reminders flow.
 */
export async function intelligentGroceryReminders(
  input: IntelligentGroceryRemindersInput
): Promise<IntelligentGroceryRemindersOutput> {
  return intelligentGroceryRemindersFlow(input);
}
