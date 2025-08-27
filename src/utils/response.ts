import { type AcpJob, AcpJobPhases } from '@virtuals-protocol/acp-node';

const URL_REGEX = /https?:\/\/[^\s\n]+/;

function url(deliverable: string | undefined): string | null {
  if (!deliverable) {
    return null;
  }

  try {
    const parsed = JSON.parse(deliverable);

    if (parsed && typeof parsed === 'object' && parsed.value) {
      const value = parsed.value;
      if (typeof value === 'string') {
        const urlMatch = value.match(URL_REGEX);
        return urlMatch ? urlMatch[0] : value;
      }
    }
  } catch {
    return deliverable;
  }

  return null;
}

export function label(phase: AcpJobPhases): string {
  switch (phase) {
    case AcpJobPhases.REQUEST:
      return 'request';
    case AcpJobPhases.NEGOTIATION:
      return 'negotiation';
    case AcpJobPhases.TRANSACTION:
      return 'transaction';
    case AcpJobPhases.EVALUATION:
      return 'evaluation';
    case AcpJobPhases.COMPLETED:
      return 'completed';
    case AcpJobPhases.REJECTED:
      return 'rejected';
    case AcpJobPhases.EXPIRED:
      return 'expired';
    default:
      return 'unknown';
  }
}

export function state(phase: AcpJobPhases): string {
  switch (phase) {
    case AcpJobPhases.REQUEST:
    case AcpJobPhases.NEGOTIATION:
    case AcpJobPhases.TRANSACTION:
    case AcpJobPhases.EVALUATION:
      return 'pending';
    case AcpJobPhases.COMPLETED:
      return 'completed';
    case AcpJobPhases.REJECTED:
    case AcpJobPhases.EXPIRED:
      return 'failed';
    default:
      return 'unknown';
  }
}

export const success = (data: unknown, options: { raw?: boolean } = {}) => {
  if (!options.raw) {
    const job = data as AcpJob;
    const status = state(job.phase);

    const jobData = {
      id: job.id,
      status,
      ...(status === 'completed' && { url: url(job.deliverable) }),
      meta: {
        phase: label(job.phase),
        deliverable: job.deliverable || null,
        requirements: job.serviceRequirement
          ? JSON.parse(job.serviceRequirement)
          : null,
        price: job.price,
        memos: job.memos.map((memo) => ({
          id: memo.id,
          content: memo.content,
          nextPhase: label(memo.nextPhase),
        })),
        clientAddress: job.clientAddress,
        providerAddress: job.providerAddress,
      },
    };

    return {
      success: true,
      data: jobData,
    };
  }

  // For generic data, just wrap it
  return {
    success: true,
    data,
  };
};

export const error = (err: unknown) => ({
  success: false,
  error: err instanceof Error ? err.message : 'Unknown error occurred',
});
