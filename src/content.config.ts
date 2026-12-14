import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const modul = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/modul' }),
  schema: z.object({
    order: z.number().int().min(1).max(6),
    title: z.string(),
    description: z.string(),
    youtubeId: z.string(),
    readTime: z.string(),
    quiz: z
      .array(
        z.object({
          question: z.string(),
          options: z.array(z.string()).min(2),
          correctIndex: z.number().int().min(0),
          explanation: z.string(),
        })
      )
      .length(3),
  }),
});

export const collections = { modul };

