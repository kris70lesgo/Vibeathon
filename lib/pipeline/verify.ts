import { PIPELINE_LIMITS } from "@/lib/config";
import { ClusterRecord, FactClaim, SourceRecord, VerificationResult } from "@/lib/types";
import { average } from "@/lib/utils";

export function runVerification(
  cluster: ClusterRecord,
  sources: SourceRecord[],
  claims: FactClaim[]
): VerificationResult {
  const clusterSources = sources.filter((source) => cluster.sourceIds.includes(source.id));
  const clusterClaims = claims.filter((claim) => claim.clusterId === cluster.id);

  const eventGroups = groupClaims(clusterClaims.filter((claim) => claim.claimType === "event"));
  const winningEvent = [...eventGroups.values()].sort((a, b) => b.weight - a.weight)[0];

  const numbersGroups = groupClaims(
    clusterClaims.filter((claim) => claim.claimType === "amount" || claim.claimType === "metric")
  );
  const winningNumbers = [...numbersGroups.values()].sort((a, b) => b.weight - a.weight)[0];

  const datesGroups = groupClaims(clusterClaims.filter((claim) => claim.claimType === "date"));
  const winningDate = [...datesGroups.values()].sort((a, b) => b.weight - a.weight)[0];

  const agreeingSourceIds = [
    ...(winningEvent?.sourceIds ?? []),
    ...(winningNumbers?.sourceIds ?? []),
    ...(winningDate?.sourceIds ?? [])
  ];

  const uniqueAgreeingSourceIds = [...new Set(agreeingSourceIds)];
  const publishable = uniqueAgreeingSourceIds.length >= PIPELINE_LIMITS.minimumPublishSources;
  const supportingSources = clusterSources.filter((source) =>
    uniqueAgreeingSourceIds.includes(source.id)
  );

  const overallConfidence = average(
    supportingSources.map((source) => source.trustScore).concat(cluster.clusterConfidence)
  );

  return {
    publishable,
    overallConfidence,
    summary: publishable
      ? `Published after ${supportingSources.length} trusted sources aligned on the core event.`
      : `Held back because only ${supportingSources.length} trusted sources aligned on the core event.`,
    consensusFacts: {
      event: winningEvent?.value ?? "",
      amount: winningNumbers?.value ?? "",
      date: winningDate?.value ?? "",
      sources: supportingSources.map((source) => source.sourceName)
    },
    agreeingSourceIds: uniqueAgreeingSourceIds
  };
}

function groupClaims(claims: FactClaim[]) {
  const output = new Map<
    string,
    { value: string; sourceIds: string[]; weight: number }
  >();

  for (const claim of claims) {
    const existing = output.get(claim.normalizedValue) ?? {
      value: claim.claimValue,
      sourceIds: [],
      weight: 0
    };

    existing.sourceIds.push(claim.sourceId);
    existing.weight += claim.extractionConfidence;
    output.set(claim.normalizedValue, existing);
  }

  return output;
}
