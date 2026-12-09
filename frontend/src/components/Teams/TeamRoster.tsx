import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Link from '@mui/material/Link';
import type { Player, PlayerPosition, Team } from '../../types';

const POSITION_GROUPS: { key: PlayerPosition | null; label: string }[] = [
  { key: 'S', label: 'Setters' },
  { key: 'OH', label: 'Outside hitters' },
  { key: 'OP', label: 'Opposites' },
  { key: 'MB', label: 'Middle blockers' },
  { key: 'L', label: 'Liberos' },
  { key: null, label: 'Other' },
];

const fmtDate = (ymd: string) =>
  new Date(`${ymd.slice(0, 10)}T00:00:00`).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

/** The team's players, grouped by position, with where and when the list was taken. */
export default function TeamRoster({ team, players }: { team: Team; players: Player[] }) {
  if (players.length === 0) {
    return (
      <Box>
        <Typography className="section-label" sx={{ mb: 1 }}>Roster</Typography>
        <Typography variant="body2" color="text.secondary">
          Roster not available yet.
          {team.website_url && (
            <>
              {' '}See the{' '}
              <Link href={team.website_url} target="_blank" rel="noopener noreferrer">official website</Link>.
            </>
          )}
        </Typography>
      </Box>
    );
  }

  return (
    <Box component="section" aria-labelledby="roster-heading">
      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5, flexWrap: 'wrap', mb: 2 }}>
        <Typography id="roster-heading" className="section-label">Roster</Typography>
        <Typography variant="caption" color="text.secondary">
          {players.length} players
          {team.roster_updated_on && <> · as of {fmtDate(team.roster_updated_on)}</>}
          {team.roster_source_url && (
            <>
              {' · '}
              <Link href={team.roster_source_url} target="_blank" rel="noopener noreferrer">
                Source
              </Link>
            </>
          )}
        </Typography>
      </Box>

      <Box sx={{ display: 'grid', rowGap: 2.5, columnGap: 5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(3, 1fr)' } }}>
        {POSITION_GROUPS.map(group => {
          const inGroup = players.filter(p => (p.position ?? null) === group.key);
          if (inGroup.length === 0) return null;
          return (
            <Box key={group.label}>
              <Typography variant="caption" color="text.secondary"
                sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                {group.label}
              </Typography>
              <Box component="ul" aria-label={group.label} sx={{ listStyle: 'none', m: 0, mt: 0.75, p: 0 }}>
                {inGroup.map(p => (
                  <Box component="li" key={p.id}
                    sx={{ display: 'flex', alignItems: 'baseline', gap: 1, py: 0.4 }}>
                    <Typography component="span" variant="body2"
                      sx={{ width: 28, flexShrink: 0, textAlign: 'right', fontWeight: 700, color: team.primary_color }}>
                      {p.number ?? ''}
                    </Typography>
                    <Typography component="span" variant="body2" sx={{ fontWeight: 600 }}>
                      {p.name}
                    </Typography>
                    {p.local_name && (
                      <Typography component="span" variant="caption" color="text.secondary">{p.local_name}</Typography>
                    )}
                    {p.nationality && (
                      <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 'auto' }}>
                        {p.nationality}
                      </Typography>
                    )}
                  </Box>
                ))}
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
