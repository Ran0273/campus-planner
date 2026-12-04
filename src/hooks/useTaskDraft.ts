import { useCallback, useEffect, useState } from 'react';

import { clearDraft, loadDraft, saveDraft } from '../storage/draftStorage';
import { TaskFormValues } from '../types/task';

function isEmpty(values: TaskFormValues): boolean {
  return !values.title.trim() && !values.subject.trim() && !values.dueDate.trim();
}

export function useTaskDraft() {
  const [foundDraft, setFoundDraft] = useState<TaskFormValues | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let isMounted = true;
    loadDraft().then((draft) => {
      if (!isMounted) return;
      setFoundDraft(draft);
      setIsLoaded(true);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleValuesChange = useCallback(
    (values: TaskFormValues) => {
      if (!isLoaded || foundDraft) return;
      if (isEmpty(values)) {
        void clearDraft();
      } else {
        void saveDraft(values);
      }
    },
    [isLoaded, foundDraft],
  );

  function restoreDraft(): TaskFormValues | null {
    const draft = foundDraft;
    setFoundDraft(null);
    return draft;
  }

  function discardDraft() {
    setFoundDraft(null);
    void clearDraft();
  }

  function removeDraft() {
    void clearDraft();
  }

  return { foundDraft, handleValuesChange, restoreDraft, discardDraft, removeDraft };
}
