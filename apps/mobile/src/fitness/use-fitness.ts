import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { useAuth } from "../auth";
import { history } from "../running/storage";
import { activityFacts, type Fact } from "./model";

export function useFitness(archive = false) {
  const { session, loading } = useAuth();
  const owner = session?.user.id ?? null;
  const key = String(owner) + ":" + archive;
  const [view, setView] = useState<{
    key: string;
    facts: Fact[];
    error?: boolean;
  }>();
  useFocusEffect(
    useCallback(() => {
      if (loading || (archive && owner !== null)) return;
      let live = true;
      void history()
        .then((items) => {
          if (live)
            setView({ key, facts: activityFacts(items, owner, archive) });
        })
        .catch(() => {
          if (live) setView({ key, facts: [], error: true });
        });
      return () => {
        live = false;
      };
    }, [owner, loading, key, archive]),
  );
  return {
    owner,
    facts: view?.key === key ? view.facts : [],
    loaded: view?.key === key && !loading,
    error: view?.key === key && view.error,
  };
}
