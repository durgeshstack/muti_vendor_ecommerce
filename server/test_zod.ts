import { z } from 'zod';

const schema = z.object({
  body: z.object({
    domain: z.preprocess((val) => (val === '' ? undefined : val), z.string().regex(/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, 'Invalid domain format').optional()),
  }),
});

async function run() {
  try {
    const res1 = await schema.parseAsync({ body: { domain: '' } });
    console.log('Result for empty string:', res1);

    const res2 = await schema.parseAsync({ body: {} });
    console.log('Result for missing field:', res2);

    const res3 = await schema.parseAsync({ body: { domain: 'shop1.com' } });
    console.log('Result for valid domain:', res3);
  } catch (error) {
    console.error('Error parsing:', error);
  }
}

run();
