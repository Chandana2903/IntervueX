import { useAuth } from "@clerk/react";
import { useEffect } from "react";
import { registerClerkTokenGetter } from "../lib/axios";

export default function AxiosClerkSync() {
  const { getToken } = useAuth();

  useEffect(() => {
    registerClerkTokenGetter(() => getToken());

    return () => {
      registerClerkTokenGetter(null);
    };
  }, [getToken]);

  return null;
}
