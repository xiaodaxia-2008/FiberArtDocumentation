import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        comments: z.boolean().optional(),
        hideFooter: z.boolean().optional(),
        date: z.coerce.date().optional(),
        categories: z.array(z.string()).optional(),
        tags: z.array(z.string()).optional(),
      }),
    }),
  }),
};
