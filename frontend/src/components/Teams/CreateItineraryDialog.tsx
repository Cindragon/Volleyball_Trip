import { useState, type FormEvent } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import MenuItem from '@mui/material/MenuItem';
import { itinerariesApi } from '../../services/api';
import type { Match, Team } from '../../types';
import { formatMatchDate, matchTripTitle } from '../../utils/matches';
import { getErrorMessage } from '../../utils/errors';
import { MAX_LENGTH, maxLengthProps } from '../../utils/limits';
import { DEFAULT_TRIP_DAYS } from '../../utils/tripLength';
import TripLengthField, { MatchDayField } from '../Itinerary/TripLengthField';

interface Props {
  team: Team;
  /** Upcoming home matches to pick the date from; empty or left out shows only the date field. */
  homeMatches?: Match[];
  /** The match the trip starts from (the schedule's "Plan trip" button). */
  initialMatch?: Match;
  open: boolean;
  onClose: () => void;
  onCreated: (itineraryId: number) => void;
}

export default function CreateItineraryDialog({ team, homeMatches = [], initialMatch, open, onClose, onCreated }: Props) {
  const defaultTitle = `${team.short_name} Pilgrimage`;
  const [title, setTitle] = useState(initialMatch ? matchTripTitle(team.short_name, initialMatch) : defaultTitle);
  const [visitDate, setVisitDate] = useState(initialMatch?.match_date ?? '');
  const [matchId, setMatchId] = useState<number | ''>(initialMatch?.id ?? '');
  const [durationDays, setDurationDays] = useState(DEFAULT_TRIP_DAYS);
  const [matchDay, setMatchDay] = useState(1);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Picking a match sets the date, and the title too unless the user already wrote their own.
  const pickMatch = (id: number | '') => {
    setMatchId(id);
    const m = homeMatches.find(x => x.id === id);
    if (!m) return;
    setVisitDate(m.match_date);
    const generated = [defaultTitle, ...homeMatches.map(x => matchTripTitle(team.short_name, x))];
    if (generated.includes(title)) setTitle(matchTripTitle(team.short_name, m));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await itinerariesApi.create({
        team_id: team.id,
        title,
        visit_date: visitDate,
        duration_days: durationDays,
        match_day: Math.min(matchDay, durationDays),
        notes,
      });
      onCreated(data.itinerary.id);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create trip.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            background: '#ebf0ff',
            border: '1px solid rgba(240,237,232,0.1)',
            borderRadius: 2,
          },
        },
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Typography variant="h6" sx={{ fontFamily: 'var(--font-display)' }}>Plan a Trip</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {team.name} · {team.arena_name}
        </Typography>
      </DialogTitle>

      <Box component="form" onSubmit={handleSubmit}>
        <DialogContent sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {error && <Alert severity="error">{error}</Alert>}

          <TextField
            label="Trip title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            slotProps={maxLengthProps(MAX_LENGTH.itineraryTitle)}
            required
            fullWidth
            size="small"
          />
          {homeMatches.length > 0 && (
            <TextField
              select
              label="Home match"
              value={matchId}
              onChange={(e) => pickMatch(e.target.value === '' ? '' : Number(e.target.value))}
              fullWidth
              size="small"
              helperText="Sets the match date for you"
            >
              <MenuItem value="">Choose a date myself</MenuItem>
              {homeMatches.map(m => (
                <MenuItem key={m.id} value={m.id}>
                  {formatMatchDate(m.match_date)}{m.start_time ? ` ${m.start_time}` : ''} · vs {m.opponent_short_name}
                </MenuItem>
              ))}
            </TextField>
          )}
          <TextField
            label="Match date"
            type="date"
            value={visitDate}
            onChange={(e) => { setVisitDate(e.target.value); setMatchId(''); }}
            required
            fullWidth
            size="small"
            slotProps={{ inputLabel: { shrink: true } }}
            helperText="The date you'll attend the match"
          />
          <TripLengthField value={durationDays} onChange={setDurationDays} />
          {durationDays > 1 && <MatchDayField value={matchDay} days={durationDays} onChange={setMatchDay} />}
          <TextField
            label="Notes (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            slotProps={maxLengthProps(MAX_LENGTH.notes)}
            multiline
            rows={2}
            fullWidth
            size="small"
            placeholder="Flight info, hotel, match ticket details…"
          />
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={onClose} color="inherit" disabled={loading}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={18} color="inherit" /> : 'Create trip'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
