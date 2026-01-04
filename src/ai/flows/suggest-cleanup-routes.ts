'use server';

/**
 * @fileOverview An AI agent for suggesting efficient cleanup routes based on alert locations.
 *
 * - suggestCleanupRoutes - A function that suggests cleanup routes.
 * - SuggestCleanupRoutesInput - The input type for the suggestCleanupRoutes function.
 * - SuggestCleanupRoutesOutput - The return type for the suggestCleanupRoutes function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestCleanupRoutesInputSchema = z.object({
  alertLocations: z
    .array(
      z.object({
        lat: z.number().describe('The latitude of the alert location.'),
        lng: z.number().describe('The longitude of the alert location.'),
      })
    )
    .describe('An array of alert locations with latitude and longitude.'),
});

export type SuggestCleanupRoutesInput = z.infer<typeof SuggestCleanupRoutesInputSchema>;

const SuggestCleanupRoutesOutputSchema = z.object({
  cleanupRoute: z
    .string()
    .describe('A suggested efficient cleanup route based on the alert locations.'),
});

export type SuggestCleanupRoutesOutput = z.infer<typeof SuggestCleanupRoutesOutputSchema>;

export async function suggestCleanupRoutes(input: SuggestCleanupRoutesInput): Promise<SuggestCleanupRoutesOutput> {
  return suggestCleanupRoutesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestCleanupRoutesPrompt',
  input: {schema: SuggestCleanupRoutesInputSchema},
  output: {schema: SuggestCleanupRoutesOutputSchema},
  prompt: `You are an AI assistant designed to suggest efficient cleanup routes for waste management based on alert locations. Given the following alert locations, suggest an optimized route for cleanup:

Alert Locations:
{{#each alertLocations}}
- Latitude: {{this.lat}}, Longitude: {{this.lng}}
{{/each}}

Suggest an efficient cleanup route:
`,
});

const suggestCleanupRoutesFlow = ai.defineFlow(
  {
    name: 'suggestCleanupRoutesFlow',
    inputSchema: SuggestCleanupRoutesInputSchema,
    outputSchema: SuggestCleanupRoutesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
