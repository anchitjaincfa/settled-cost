export type DataOrigin = "simulated" | "live";
export type CostBasis =
  | "list_estimate"
  | "contract_estimate"
  | "invoice_allocated"
  | "assumed_rate";
export type CostCategory = "model" | "tool" | "labor" | "shared" | "unattributed";
export type LedgerKind = "accrual" | "reversal" | "allocation" | "variance";
export type EpisodeState = "open" | "provisional" | "settled" | "failed";
export type HandlingMode = "autonomous" | "human_assisted" | "escalated_to_human";
export type OutcomeEvidence = "confirmed" | "assumed" | "timeout";
export type Assurance =
  | "system_of_record_signed"
  | "customer_api"
  | "manual"
  | "simulated";

export interface CohortPolicy {
  readonly id: string;
  readonly reopenWindowHours: number;
  readonly includesAgentTouchedOnly: true;
}

export interface Episode {
  readonly id: string;
  readonly cohortId: string;
  readonly openedAt: string;
  readonly state: EpisodeState;
  readonly resolvedAt: string | null;
  readonly sourceWatermark: string | null;
  readonly agentRuns: number;
  readonly handlingMode: HandlingMode;
  readonly outcomeEvidence: OutcomeEvidence;
  readonly sourceAssurance: Assurance;
  readonly revision: number;
  readonly qualifyingReopens: number;
  readonly postSettlementRecurrences: number;
}

export interface CostLine {
  readonly id: string;
  readonly cohortId: string;
  readonly episodeId: string | null;
  readonly category: CostCategory;
  readonly basis: CostBasis;
  readonly kind: LedgerKind;
  readonly microUsd: bigint;
  readonly effectiveAt: string;
  readonly reversesLineId?: string;
  readonly replacesLineId?: string;
}

export interface Gap {
  readonly id: string;
  readonly episodeId: string | null;
  readonly kind:
    | "missing_usage"
    | "unknown_price"
    | "unattributed_cost"
    | "source_watermark"
    | "invoice_residual";
  readonly affectedMicroUsd: bigint | null;
  readonly detail: string;
}

export interface CohortInput {
  readonly id: string;
  readonly origin: DataOrigin;
  readonly policy: CohortPolicy;
  readonly asOf: string;
  readonly outcomeMaturity: "provisional" | "settled";
  readonly costMaturity: "estimated" | "reconciled";
  readonly episodes: readonly Episode[];
  readonly ledger: readonly CostLine[];
  readonly gaps: readonly Gap[];
}

export interface BasisAmount {
  readonly basis: CostBasis;
  readonly microUsd: bigint;
}

export interface FullyLoadedMetric {
  readonly cohortId: string;
  readonly origin: DataOrigin;
  readonly numeratorMicroUsd: bigint;
  readonly denominatorSettledEpisodes: number;
  readonly eligibleEpisodeCount: number;
  readonly microUsdPerSettledEpisode: bigint | null;
  readonly availability:
    | "available"
    | "undefined_zero_settled"
    | "undefined_no_cost_data";
  readonly numeratorCompleteness: "complete" | "lower_bound";
  readonly basis: "none" | "single" | "composite";
  readonly basisComposition: readonly BasisAmount[];
  readonly outcomeMaturity: CohortInput["outcomeMaturity"];
  readonly costMaturity: CohortInput["costMaturity"];
  readonly gapIds: readonly string[];
  readonly handlingBreakdown: Readonly<Record<HandlingMode, number>>;
  readonly evidenceBreakdown: Readonly<Record<OutcomeEvidence, number>>;
}
