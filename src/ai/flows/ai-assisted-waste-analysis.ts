'use server';

/**
 * @fileOverview Provides AI-powered analysis of waste scenarios at specific bin locations.
 *
 * - aiAssistedWasteAnalysis - A function that handles the waste analysis process.
 * - AiAssistedWasteAnalysisInput - The input type for the aiAssistedWasteAnalysis function.
 * - AiAssistedWasteAnalysisOutput - The return type for the aiAssistedWasteAnalysis function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiAssistedWasteAnalysisInputSchema = z.object({
  latitude: z.number().describe('The latitude of the bin location.'),
  longitude: z.number().describe('The longitude of the bin location.'),
});
export type AiAssistedWasteAnalysisInput = z.infer<typeof AiAssistedWasteAnalysisInputSchema>;

const AiAssistedWasteAnalysisOutputSchema = z.object({
  analysis: z.string().describe('AI-generated text analysis of the waste scenario.'),
});
export type AiAssistedWasteAnalysisOutput = z.infer<typeof AiAssistedWasteAnalysisOutputSchema>;

export async function aiAssistedWasteAnalysis(input: AiAssistedWasteAnalysisInput): Promise<AiAssistedWasteAnalysisOutput> {
  return aiAssistedWasteAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiAssistedWasteAnalysisPrompt',
  input: {schema: AiAssistedWasteAnalysisInputSchema},
  output: {schema: AiAssistedWasteAnalysisOutputSchema},
  prompt: `You are an expert in waste management and environmental science. You are tasked with analyzing waste scenarios at specific bin locations.

  Based on the location (latitude: {{{latitude}}}, longitude: {{{longitude}}}), provide a detailed analysis of the waste scenario, including the probable type of waste, estimated volume, and any potential environmental hazards. Also suggest the possible causes that lead to the waste scenario.

  Ensure that the analysis is concise and actionable, so waste management operators can quickly assess the situation and dispatch appropriate resources.
`,
});

const aiAssistedWasteAnalysisFlow = ai.defineFlow(
  {
    name: 'aiAssistedWasteAnalysisFlow',
    inputSchema: AiAssistedWasteAnalysisInputSchema,
    outputSchema: AiAssistedWasteAnalysisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
