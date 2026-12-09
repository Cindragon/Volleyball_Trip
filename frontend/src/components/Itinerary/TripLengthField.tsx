import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import { MAX_TRIP_DAYS, tripDayNumbers, tripLengthLabel } from '../../utils/tripLength';

/** Picks which day of a `days`-long trip the match is on. */
export function MatchDayField({
  value, days, onChange,
}: { value: number; days: number; onChange: (day: number) => void }) {
  return (
    <TextField
      select
      label="Match on"
      value={Math.min(value, days)}
      onChange={(e) => onChange(Number(e.target.value))}
      fullWidth
      size="small"
      helperText="Arrive a few days early to explore first"
    >
      {tripDayNumbers(days).map(day => (
        <MenuItem key={day} value={day}>Day {day}</MenuItem>
      ))}
    </TextField>
  );
}

/** Picks how many days a trip lasts, from 1 to MAX_TRIP_DAYS. */
export default function TripLengthField({
  value, onChange, helperText,
}: { value: number; onChange: (days: number) => void; helperText?: string }) {
  return (
    <TextField
      select
      label="Trip length"
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      fullWidth
      size="small"
      helperText={helperText}
    >
      {tripDayNumbers(MAX_TRIP_DAYS).map(days => (
        <MenuItem key={days} value={days}>{tripLengthLabel(days)}</MenuItem>
      ))}
    </TextField>
  );
}
