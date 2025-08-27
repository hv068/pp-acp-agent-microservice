import AcpClient, {
  AcpContractClient,
  type AcpJob,
  AcpJobPhases,
  type BrowsedAcpAgent,
} from '@virtuals-protocol/acp-node';
import env from '../config/env.js';
import { hook } from '../utils/webhook.js';

class ACP {
  acpClient!: AcpClient;

  async discoverAgent(
    name: string,
    cluster?: string
  ): Promise<BrowsedAcpAgent> {
    try {
      const options = cluster ? { cluster } : {};
      const agents = await this.acpClient.browseAgents(name, options);
      if (!agents.length) {
        throw new Error(`${name} not found`);
      }
      console.log(`[ACP/AGENT] ${name} found`);
      return agents[0];
    } catch (error) {
      console.error(`[ACP/AGENT] [ERROR] ${name} discovery failed:`, error);
      throw error;
    }
  }

  async init() {
    this.acpClient = new AcpClient({
      acpContractClient: await AcpContractClient.build(
        env.WHITELISTED_WALLET_PRIVATE_KEY,
        +env.AGENT_ENTITIY_ID,
        env.AGENT_WALLET_ADDRESS
      ),
      onNewTask: async (job: AcpJob) => {
        try {
          switch (job.phase) {
            case AcpJobPhases.NEGOTIATION:
              if (
                job.memos.find((m) => m.nextPhase === AcpJobPhases.TRANSACTION)
              ) {
                console.log(`[ACP/JOB] [${job.id}] [NEGOTIATION]`);
                try {
                  console.log(`[ACP/JOB] [${job.id}] [PAYMENT] START`);
                  await job.pay(job.price);
                  console.log(`[ACP/JOB] [${job.id}] [PAYMENT] END`);
                } catch (error) {
                  console.error(
                    `[ACP/JOB] [ERROR] [${job.id}] [PAYMENT] FAILED:`,
                    error
                  );
                }
              }
              break;

            case AcpJobPhases.COMPLETED:
              console.log(`[ACP/JOB] [${job.id}] [COMPLETED]`);
              await hook(job);
              break;

            case AcpJobPhases.REJECTED:
              console.log(`[ACP/JOB] [${job.id}] [REJECTED]`);
              break;

            case AcpJobPhases.EXPIRED:
              console.log(`[ACP/JOB] [${job.id}] [EXPIRED]`);
              break;

            default:
              console.log(
                `[ACP/JOB] [${job.id}] [${job.phase}] Unhandled phase`
              );
              break;
          }
        } catch (error) {
          console.error(`[ACP/JOB] [ERROR] [${job.id}]`, error);
        }
      },
      onEvaluate: async (job: AcpJob) => {
        try {
          console.log(`[ACP/EVAL] [${job.id}] Evaluation started`);
          await job.evaluate(true, 'self-evaluated');
          console.log(`[ACP/EVAL] [${job.id}] Evaluation completed`);
        } catch (error) {
          console.error(`[ACP/EVAL] [ERROR] [${job.id}]`, error);
        }
      },
    });

    console.log('[ACP] Client initialized successfully');
  }
}

export const acp = new ACP();
