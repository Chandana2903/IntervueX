import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { sessionApi } from "../api/sessions";

export function useSessions() {
  return useQuery({
    queryKey: ["sessions"],
    queryFn: sessionApi.listSessions,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

export function useSessionById(id) {
  return useQuery({
    queryKey: ["session", id],
    queryFn: () => sessionApi.getSessionById(id),
    enabled: Boolean(id),
    refetchInterval: 4000,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

export function useCreateSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: sessionApi.createSession,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
    },
  });
}

export function useJoinSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: sessionApi.joinSession,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
      queryClient.setQueryData(["session", data.session._id], { session: data.session });
    },
  });
}

export function useEndSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: sessionApi.endSession,
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
      queryClient.invalidateQueries({ queryKey: ["session", id] });
    },
  });
}

export function useSendSessionMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ sessionId, ...payload }) => sessionApi.sendMessage(sessionId, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["session", variables.sessionId] });
    },
  });
}
