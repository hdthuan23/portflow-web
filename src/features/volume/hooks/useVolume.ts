import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useIdempotentMutation } from "@/shared/hooks/useIdempotentMutation";
import {
  batchRecords,
  createPeriod,
  fetchPeriod,
  lockPeriod,
  reopenPeriod,
  type CreatePeriodRequest,
  type RecordRequest,
} from "../api/volume";

export const volumeKeys = {
  all: ["volume"] as const,
  period: (id: string) => ["volume", "period", id] as const,
};

export function useVolumePeriod(id: string | undefined) {
  return useQuery({
    queryKey: volumeKeys.period(id ?? ""),
    queryFn: () => fetchPeriod(id!),
    enabled: !!id,
    refetchOnWindowFocus: true,
  });
}

export function useCreateVolumePeriod() {
  const client = useQueryClient();
  return useIdempotentMutation(
    (input: CreatePeriodRequest, key) => createPeriod(input, key),
    { onSuccess: () => void client.invalidateQueries({ queryKey: volumeKeys.all }) },
  );
}

export function useBatchVolumeRecords(periodId: string) {
  const client = useQueryClient();
  return useIdempotentMutation(
    (records: RecordRequest[], key) => batchRecords(periodId, records, key),
    { onSuccess: () => void client.invalidateQueries({ queryKey: volumeKeys.period(periodId) }) },
  );
}

export function useLockVolumePeriod(periodId: string) {
  const client = useQueryClient();
  return useIdempotentMutation(
    (_: void, key) => lockPeriod(periodId, key),
    { onSuccess: () => void client.invalidateQueries({ queryKey: volumeKeys.period(periodId) }) },
  );
}

export function useReopenVolumePeriod(periodId: string) {
  const client = useQueryClient();
  return useIdempotentMutation(
    (reason: string, key) => reopenPeriod(periodId, reason, key),
    { onSuccess: () => void client.invalidateQueries({ queryKey: volumeKeys.period(periodId) }) },
  );
}
