import { PIPELINE_LIMITS } from "@/lib/config";
import { ClusterRecord, FactClaim, SourceRecord, VerificationResult } from "@/lib/types";
import { average, titleOverlapScore } from "@/lib/utils";

export function runVerification(
  cluster: ClusterRecord,
  sources: SourceRecord[],
  claims: FactClaim[]
): VerificationResult {
  const clusterSources = sources.filter((source) => cluster.sourceIds.includes(source.id));
  const clusterClaims = claims.filter((claim) => claim.clusterId === cluster.id);

  const sourceById = new Map(clusterSources.map((source) => [source.id, source]));
  const eventGroups = groupEventClaims(
    clusterClaims.filter((claim) => claim.claimType === "event"),
    sourceById
  );
  const winningEvent = [...eventGroups.values()].sort((a, b) => b.weight - a.weight)[0];

  const eventSupportingSourceIds = winningEvent?.sourceIds ?? [];
  const eventSupportingSources = clusterSources.filter((source) =>
    eventSupportingSourceIds.includes(source.id)
  );
  const trustedSupportingSources = eventSupportingSources.filter(
    (source) => source.trustScore >= 0.5
  );

  const uniqueDomains = [...new Set(trustedSupportingSources.map((source) => source.domain))];
  const publishable = uniqueDomains.length >= PIPELINE_LIMITS.minimumPublishSources;

  const numbersGroups = groupClaims(
    clusterClaims.filter(
      (claim) =>
        (claim.claimType === "amount" || claim.claimType === "metric") &&
        trustedSupportingSources.some((source) => source.id === claim.sourceId) &&
        isUsefulNumberClaim(claim.claimValue)
    ),
    sourceById
  );
  const winningNumbers = [...numbersGroups.values()].sort((a, b) => b.weight - a.weight)[0];

  const datesGroups = groupClaims(
    clusterClaims.filter(
      (claim) =>
        claim.claimType === "date" &&
        trustedSupportingSources.some((source) => source.id === claim.sourceId) &&
        isUsefulDateClaim(claim.claimValue)
    ),
    sourceById
  );
  const winningDate = [...datesGroups.values()].sort((a, b) => b.weight - a.weight)[0];

  const overallConfidence = average(
    trustedSupportingSources.map((source) => source.trustScore).concat(cluster.clusterConfidence)
  );

  return {
    publishable,
    overallConfidence,
    summary: publishable
      ? `Published after ${uniqueDomains.length} distinct domains aligned on the core event.`
      : `Held back because only ${uniqueDomains.length} distinct domains aligned on the core event.`,
    consensusFacts: {
      event: winningEvent?.value ?? "",
      amount:
        winningNumbers && winningNumbers.domainCount >= 2 ? winningNumbers.value : "",
      date: winningDate && winningDate.domainCount >= 2 ? winningDate.value : "",
      sources: [...new Set(trustedSupportingSources.map((source) => source.sourceName))]
    },
    agreeingSourceIds: trustedSupportingSources.map((source) => source.id)
  };
}

function groupClaims(
  claims: FactClaim[],
  sourceById: Map<string, SourceRecord>
) {
  const output = new Map<
    string,
    { value: string; sourceIds: string[]; weight: number; domainCount: number }
  >();

  for (const claim of claims) {
    const source = sourceById.get(claim.sourceId);
    if (!source) continue;

    const existing = output.get(claim.normalizedValue) ?? {
      value: claim.claimValue,
      sourceIds: [],
      weight: 0,
      domainCount: 0
    };

    if (!existing.sourceIds.includes(claim.sourceId)) {
      existing.sourceIds.push(claim.sourceId);
    }

    existing.weight += claim.extractionConfidence * source.trustScore;
    existing.domainCount = [
      ...new Set(existing.sourceIds.map((sourceId) => sourceById.get(sourceId)?.domain))
    ].filter(Boolean).length;
    output.set(claim.normalizedValue, existing);
  }

  return output;
}

function groupEventClaims(
  claims: FactClaim[],
  sourceById: Map<string, SourceRecord>
) {
  const groups: Array<{
    value: string;
    sourceIds: string[];
    weight: number;
    domainCount: number;
  }> = [];

  for (const claim of claims) {
    const source = sourceById.get(claim.sourceId);
    if (!source) continue;

    const existing = groups.find(
      (group) => titleOverlapScore(group.value, claim.claimValue) >= 0.34
    );

    if (!existing) {
      groups.push({
        value: claim.claimValue,
        sourceIds: [claim.sourceId],
        weight: claim.extractionConfidence * source.trustScore,
        domainCount: 1
      });
      continue;
    }

    if (!existing.sourceIds.includes(claim.sourceId)) {
      existing.sourceIds.push(claim.sourceId);
    }

    existing.weight += claim.extractionConfidence * source.trustScore;
    existing.domainCount = [
      ...new Set(existing.sourceIds.map((sourceId) => sourceById.get(sourceId)?.domain))
    ].filter(Boolean).length;
  }

  return groups;
}

function isUsefulNumberClaim(value: string) {
  const trimmed = value.trim();
  if (/^\d{4}$/.test(trimmed)) return false;
  return /\$|million|billion|trillion|%|users|employees|m\b|bn\b/i.test(trimmed);
}

function isUsefulDateClaim(value: string) {
  return /[A-Za-z]+\s+\d{1,2}|20\d{2}-\d{2}-\d{2}/.test(value);
}
