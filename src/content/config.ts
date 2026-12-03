import { defineCollection, z } from 'astro:content';

export const collections = {
  modules: defineCollection({
    type: 'content',
    schema: z.object({
      title: z.string().min(3),
      description: z.string().min(75).max(166),
      code: z.string().min(2).max(16),
      group: z.enum(['Rotina de campo', 'Acompanhamento', 'Saúde e capacitação']),
      connection: z.enum(['fila', 'leitura', 'online']),
      related: z.array(z.string()).min(2).max(3),
      order: z.number().int().min(1).max(10),
    }),
  }),
};
