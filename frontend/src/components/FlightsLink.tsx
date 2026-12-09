import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import FlightTakeoffIcon from '@mui/icons-material/FlightTakeoff';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { teamFlightsUrl } from '../utils/googleFlights';
import { airportsForCity } from '../utils/airports';
import { ORIGIN_AIRPORTS, loadOriginAirport, saveOriginAirport } from '../utils/originAirport';

/**
 * A Google Flights search link for a team's home city, with a picker for the
 * Taiwan airport to fly from (remembered on this device). No flight API is
 * called. Renders nothing when the city has no known airport.
 */
export default function FlightsLink({
  city, startDate, tripDays, variant = 'text',
}: {
  city: string;
  /** First day of the trip; without it the search has no dates. */
  startDate?: string;
  tripDays?: number;
  /** "outlined" for header buttons, "text" for a quiet link. */
  variant?: 'text' | 'outlined';
}) {
  const [from, setFrom] = useState(loadOriginAirport);
  const airport = airportsForCity(city)[0];
  const url = teamFlightsUrl(city, { startDate, tripDays, from });
  if (!url || !airport) return null;

  const pickOrigin = (code: string) => {
    setFrom(code);
    saveOriginAirport(code);
  };

  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
      <TextField
        select
        size="small"
        label="From"
        value={from}
        onChange={e => pickOrigin(e.target.value)}
        sx={{ minWidth: 92, '& .MuiInputBase-input': { fontSize: '0.8rem', py: 0.75 } }}
        slotProps={{ select: { renderValue: v => String(v) } }}
      >
        {ORIGIN_AIRPORTS.map(a => <MenuItem key={a.code} value={a.code}>{a.label}</MenuItem>)}
      </TextField>
      <Button
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        size="small"
        variant={variant}
        startIcon={<FlightTakeoffIcon />}
        endIcon={variant === 'text' ? <OpenInNewIcon /> : undefined}
        aria-label={`View flights from ${from} to ${airport} on Google Flights (opens in a new tab)`}
        sx={variant === 'text'
          ? { color: 'text.secondary', fontSize: '0.78rem', px: 0 }
          : { fontSize: '0.8rem' }}
      >
        {variant === 'text' ? `Flights to ${airport} on Google Flights` : `Flights to ${airport}`}
      </Button>
    </Box>
  );
}
