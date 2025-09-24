
'use server';
/**
 * @fileOverview An AI flow for generating a sales summary.
 *
 * - generateSummary - A function that generates a summary of sales data.
 * - SalesDataSchema - The Zod schema for the input data.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const ProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  price: z.number(),
  stock: z.number(),
  image: z.string(),
  size: z.string(),
});

const CustomerSchema = z.object({
  id: z.string(),
  name: z.string(),
  town: z.string(),
  address: z.string(),
  contactPerson: z.string(),
  phone: z.string(),
  email: z.string(),
  status: z.enum(["Active", "Inactive", "Lead"]),
  storefrontImage: z.string().optional(),
});

const OrderSchema = z.object({
  id: z.string(),
  customerId: z.string(),
  date: z.string(),
  items: z.array(z.tuple([z.string(), z.number()])), // Map as array of [productId, quantity]
});

const InteractionSchema = z.object({
  id: z.string(),
  customerId: z.string(),
  type: z.enum(["Call", "Email", "Meeting", "Competitor Activity"]),
  date: z.string(),
  notes: z.string(),
});

const SalesDataSchema = z.object({
    customers: z.array(CustomerSchema),
    orders: z.array(OrderSchema),
    interactions: z.array(InteractionSchema),
    products: z.array(ProductSchema),
});

export type SalesData = z.infer<typeof SalesDataSchema>;

const summaryFlow = ai.defineFlow(
  {
    name: 'summaryFlow',
    inputSchema: SalesDataSchema,
    outputSchema: z.string(),
  },
  async (data) => {
    const prompt = `
        You are an expert sales analyst for a representative in the food and deli industry. 
        Your task is to provide a concise, insightful summary based on the provided data.
        The user is a busy sales rep, so be direct and highlight the most important takeaways.

        Here is the data:
        - Customers: ${JSON.stringify(data.customers, null, 2)}
        - Orders: ${JSON.stringify(data.orders, null, 2)}
        - Interactions: ${JSON.stringify(data.interactions, null, 2)}
        - Products: ${JSON.stringify(data.products, null, 2)}

        Based on this data, provide a summary covering the following points in markdown format:
        1.  **Overall Sales Performance**: Briefly summarize total sales, number of orders, and average order value. Identify any clear trends.
        2.  **Top Customers**: List the top 3 customers by order value or frequency.
        3.  **Customer Behavior & Insights**: Mention any notable customer behaviors, like who hasn't ordered in a while, or any patterns from interaction logs.
        4.  **Product Performance**: Highlight the best-selling products.
        5.  **Actionable Recommendations**: Provide 1-2 clear, actionable recommendations for the sales rep. For example: "Focus on re-engaging Customer X" or "Promote Product Y to customers who haven't bought it yet."

        Keep the summary to a few paragraphs. Be professional and data-driven.
    `;

    const llmResponse = await ai.generate({
      prompt: prompt,
      model: 'googleai/gemini-2.0-flash',
      config: {
        temperature: 0.3,
      },
    });

    return llmResponse.text;
  }
);

export async function generateSummary(data: SalesData): Promise<string> {
  return await summaryFlow(data);
}
