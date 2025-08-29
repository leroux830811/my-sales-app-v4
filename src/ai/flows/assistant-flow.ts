'use server';
/**
 * @fileOverview An AI assistant for sales professionals.
 *
 * - askAssistant - A function that handles queries to the AI assistant.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export async function askAssistant(query: string): Promise<string> {
  const assistantFlow = ai.defineFlow(
    {
      name: 'assistantFlow',
      inputSchema: z.string(),
      outputSchema: z.string(),
    },
    async (prompt) => {
      const llmResponse = await ai.generate({
        prompt: prompt,
        model: 'googleai/gemini-2.0-flash',
        config: {
          temperature: 0.7,
        },
        system: `You are an expert assistant for a sales representative in the food and deli industry. 
                 Your goal is to provide concise, helpful, and accurate information.
                 You can answer questions about market trends, product information, sales techniques, competitor analysis, and more.
                 Keep your answers clear and to the point.`,
      });

      return llmResponse.text;
    }
  );

  return await assistantFlow(query);
}
