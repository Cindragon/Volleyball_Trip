import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import { MAX_TRIP_DAYS, tripDayNumbers, tripLengthLabel } from '../../utils/tripLength';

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
