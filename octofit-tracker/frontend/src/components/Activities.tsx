import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Activity = { _id?: string; type: string; minutes: number; points: number };

export default function Activities() {
  const [activities, setActivities] = useState<Activity[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getJson<{ activities: Activity[] }>('/api/activities')
      .then(({ activities: result }) => {
        if (active) setActivities(result);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'The request failed.');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <CapabilityCard title="Activities" description="Track student activity minutes and points.">
      {error ? <p role="alert">Unable to load activities: {error}</p>
        : activities === null ? <p role="status">Loading activities...</p>
          : activities.length === 0 ? <p>No activities yet.</p>
            : <ul>{activities.map((activity, index) => (
              <li key={activity._id ?? index}>
                {activity.type}: {activity.minutes} minutes, {activity.points} points
              </li>
            ))}</ul>}
    </CapabilityCard>
  );
}
