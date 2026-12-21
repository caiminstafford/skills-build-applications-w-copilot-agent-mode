import { CapabilityCard } from './CapabilityCard.js';
import { useApiData } from '../hooks/useApiData.js';

type Team = { _id?: string; name: string; mascot?: string; members?: string[] };

export default function Teams() {
  const state = useApiData<{ teams: Team[] }>('/api/teams');

  return (
    <CapabilityCard title="Teams" description="Manage teams and members.">
      {state.status === 'loading' ? <p role="status">Loading teams...</p>
        : state.status === 'error' ? <p role="alert">Unable to load teams: {state.message}</p>
          : state.data.teams.length === 0 ? <p>No teams yet.</p>
            : <ul>{state.data.teams.map((team, index) => (
              <li key={team._id ?? index}>
                {team.name}{team.mascot ? ` (${team.mascot})` : ''}
                {team.members ? ` — ${team.members.length} members` : ''}
              </li>
            ))}</ul>}
    </CapabilityCard>
  );
}
