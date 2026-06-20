import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { problemsApi } from "../api/problems";

export function useProblems() {
  return useQuery({
    queryKey: ["problems"],
    queryFn: () => problemsApi.listProblems(),
    retry: false,
    refetchOnWindowFocus: false,
  });
}

export function useProblem(id) {
  return useQuery({
    queryKey: ["problem", id],
    queryFn: () => problemsApi.getProblem(id),
    enabled: Boolean(id),
    retry: false,
    refetchOnWindowFocus: false,
  });
}

export function useCreateProblem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: problemsApi.createProblem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["problems"] });
    },
  });
}
