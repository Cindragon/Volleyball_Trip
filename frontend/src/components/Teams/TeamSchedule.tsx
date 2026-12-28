import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Link from '@mui/material/Link';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import type { LeagueSchedule, Match, Team } from '../../types';
import { formatMatchDate, splitMatches, teamScore, todayIn } from '../../utils/matches';

const SHOWN = 6;

const fmtDay = (ymd: string) =>
  new Date(`${ymd.slice(0, 10)}T00:00:00`).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

interface Props {
  team: Team;
  matches: Match[];
  schedule: LeagueSchedule | null;
  /** Offered on upcoming home matches; leave out to hide the button (signed out). */
  onPlanTrip?: (match: Match) => void;
}

function MatchRow({ match, onPlanTrip }: { match: Match; onPlanTrip?: (m: Match) => void }) {
  const score = teamScore(match);
  const when = match.date_confirmed ? formatMatchDate(match.match_date) : `${formatMatchDate(match.match_date)} (round date)`;
  // Some leagues drop the start time once a match is played; it isn't still to be confirmed.
  const time = match.start_time ?? (score ? null : 'Time TBC');
  return (
    <Box
      component="li"
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr auto', sm: '150px 1fr auto' },
        columnGap: 2,
        rowGap: 0.25,
        alignItems: 'center',
        py: 1.25,
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Box>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>{when}</Typography>
        <Typography variant="caption" color="text.secondary">
          {time && `${time} · `}Round {match.round}
        </Typography>
      </Box>
      <Box sx={{ minWidth: 0, gridColumn: { xs: '1 / -1', sm: 'auto' }, gridRow: { xs: 2, sm: 'auto' } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <Chip
            label={match.is_home ? 'Home' : 'Away'}
            size="small"
            color={match.is_home ? 'primary' : 'default'}
            variant={match.is_home ? 'filled' : 'outlined'}
            sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700 }}
          />
          <Typography variant="body2">
            {match.is_home ? 'vs ' : 'at '}
            <Link component={RouterLink} to={`/teams/${match.opponent_id}`} underline="hover">
              {match.opponent_name}
            </Link>
          </Typography>
        </Box>
        {match.venue && (
          <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
            {match.venue}
          </Typography>
        )}
      </Box>
      <Box sx={{ textAlign: 'right' }}>
        {score ? (
          <Typography
            variant="body2"
            sx={{ fontWeight: 700, color: score.won > score.lost ? 'success.main' : 'text.secondary' }}
            aria-label={`${score.won > score.lost ? 'Won' : 'Lost'} ${score.won}–${score.lost}`}
          >
            {score.won > score.lost ? 'W' : 'L'} {score.won}–{score.lost}
          </Typography>
        ) : onPlanTrip && match.is_home ? (
          <Button size="small" variant="outlined" onClick={() => onPlanTrip(match)}>Plan trip</Button>
        ) : null}
      </Box>
    </Box>
  );
}

function MatchList({ label, matches, onPlanTrip, empty }: {
  label: string; matches: Match[]; onPlanTrip?: (m: Match) => void; empty: string;
}) {
  const [all, setAll] = useState(false);
  const shown = all ? matches : matches.slice(0, SHOWN);
  return (
    <Box>
      <Typography variant="subtitle2" sx={{ mb: 0.5 }}>{label}</Typography>
      {matches.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>{empty}</Typography>
      ) : (
        <>
          <Box component="ul" aria-label={label} sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {shown.map(m => <MatchRow key={m.id} match={m} onPlanTrip={onPlanTrip} />)}
          </Box>
          {matches.length > SHOWN && (
            <Button size="small" onClick={() => setAll(v => !v)} sx={{ mt: 1, px: 0 }}>
              {all ? 'Show fewer' : `Show all ${matches.length}`}
            </Button>
          )}
        </>
      )}
    </Box>
  );
}

/** The team's league matches: what's coming up (with a trip button on home games) and recent results. */
export default function TeamSchedule({ team, matches, schedule, onPlanTrip }: Props) {
  if (!schedule || matches.length === 0) {
    return (
      <Box>
        <Typography className="section-label" sx={{ mb: 1 }}>Schedule</Typography>
        <Typography variant="body2" color="text.secondary">
          Schedule not available yet.
          {schedule && (
            <>
              {' '}See the{' '}
              <Link href={schedule.source_url} target="_blank" rel="noopener noreferrer">official schedule</Link>.
            </>
          )}
        </Typography>
      </Box>
    );
  }

  const { upcoming, past } = splitMatches(matches, todayIn(schedule.timezone));

  return (
    <Box component="section" aria-labelledby="schedule-heading">
      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5, flexWrap: 'wrap', mb: 2 }}>
        <Typography id="schedule-heading" className="section-label">Schedule</Typography>
        <Typography variant="caption" color="text.secondary">
          Local time in {team.country} · as of {fmtDay(schedule.updated_on)} ·{' '}
          <Link href={schedule.source_url} target="_blank" rel="noopener noreferrer">Official schedule</Link>
        </Typography>
      </Box>
      {!schedule.complete && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          The league announces matches a few rounds at a time; later rounds aren't listed yet.
        </Typography>
      )}
      <Box sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
        <MatchList label="Upcoming" matches={upcoming} onPlanTrip={onPlanTrip} empty="No upcoming matches listed." />
        <MatchList label="Results" matches={past} empty="No matches played yet." />
      </Box>
    </Box>
  );
}
