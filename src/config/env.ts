import 'dotenv/config';
import { z } from 'zod';

const ENVSchema = z.object({
  AGENT_ENTITIY_ID: z.string().min(1),
  AGENT_WALLET_ADDRESS: z.string().min(1) as z.ZodType<`0x${string}`>,
  WHITELISTED_WALLET_PRIVATE_KEY: z.string().min(1) as z.ZodType<`0x${string}`>,
});

export type Env = z.infer<typeof ENVSchema>;
export const env: Env = ENVSchema.parse(process.env);

export default env;
