import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import CircularProgress from '@mui/material/CircularProgress';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Alert from '@mui/material/Alert';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import StarIcon from '@mui/icons-material/Star';
import { itinerariesApi, placesApi } from '../../services/api';
import { getErrorMessage } from '../../utils/errors';
import { PLACE_TYPES, categoryForPlaceType, type AddStopPlaceType } from '../../utils/stopCategory';
import type { Itinerary, ItineraryStop, NearbyPlace } from '../../types';
import { tripDayNumbers, tripDaysOf } from '../../utils/tripLength';
import { nextOrderIndex } from '../../utils/stopOrder';
import { MAX_LENGTH, maxLengthProps } from '../../utils/limits';

/** Search radii offered, in metres (Google allows up to 50 km). */
const SEARCH_RADII = [1000, 3000, 10000, 25000, 50000] as const;
const ARENA = 'arena';

export default function AddStopDialog({
  itinerary, open, onClose, onAdded, initialDay = 1, initialPlaceType = 'tourist_attraction',
}: {
  itinerary: Itinerary; open: boolean;
  onClose: () => void; onAdded: (stop: ItineraryStop) => void;
  /** The day selected when the dialog opens (the day tab the user is on). */
  initialDay?: number;
  /** The place type searched first, e.g. lodging when adding a hotel for a night. */
  initialPlaceType?: AddStopPlaceType;
}) {
  const [placeType, setPlaceType] = useState<AddStopPlaceType>(initialPlaceType);
  // Search around the arena or around any stop already in the trip (say, a
  // hotel in another town), within a chosen radius, optionally by keyword.
  const [center, setCenter] = useState<string>(ARENA);
  const [radius, setRadius] = useState<number>(3000);
  const [keywordInput, setKeywordInput] = useState('');
  const [keyword, setKeyword] = useState('');
  const [placesResult, setPlacesResult] = useState<{ key: string; places: NearbyPlace[] } | null>(null);
  const days = tripDaysOf(itinerary);
  const [day, setDay] = useState(Math.min(Math.max(1, initialDay), days));
  const [adding, setAdding] = useState<string | null>(null);
  const [addError, setAddError] = useState('');

  const tripStops = itinerary.stops ?? [];
  const centerStop = center === ARENA ? undefined : tripStops.find(s => String(s.id) === center);
  const lat = centerStop?.lat ?? itinerary.team_lat;
  const lng = centerStop?.lng ?? itinerary.team_lng;
  // The curated fallback lists places by the team's city, so only use it around the arena.
  const city = centerStop ? undefined : itinerary.team_city;
  const placesKey = `${lat},${lng}:${placeType}:${radius}:${keyword}`;

  // Loading is derived from the request key (no setState in the effect body),
  // and stale responses are ignored when the search changes mid-request.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    placesApi.nearby({ lat, lng, type: placeType, radius, city, keyword: keyword || undefined })
      .then(({ data }) => { if (!cancelled) setPlacesResult({ key: placesKey, places: data.results }); })
      .catch(() => { if (!cancelled) setPlacesResult({ key: placesKey, places: [] }); });
    return () => { cancelled = true; };
  }, [open, placeType, lat, lng, city, radius, keyword, placesKey]);

  const places = placesResult?.places ?? [];
  const loading = open && placesResult?.key !== placesKey;

  const handleAdd = async (place: NearbyPlace) => {
    setAdding(place.place_id);
    try {
      const category = categoryForPlaceType(placeType);

      const { data } = await itinerariesApi.addStop(itinerary.id, {
        place_id: place.place_id,
        name: place.name,
        address: place.address,
        lat: place.lat,
        lng: place.lng,
        category,
        day,
        order_index: nextOrderIndex(itinerary.stops ?? [], day),
        photo_reference: place.photo_reference ?? undefined,
      });
      onAdded(data.stop);
    } catch (err) {
      setAddError(getErrorMessage(err, `Failed to add "${place.name}". Please try again.`));
    } finally {
      setAdding(null);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth
      slotProps={{ paper: { sx: { background: '#ebf0ff', border: '1px solid rgba(240,237,232,0.1)', borderRadius: 2, maxHeight: '80vh' } } }}>
      <DialogTitle sx={{ pb: 0 }}>
        <Typography variant="h6" sx={{ fontFamily: 'var(--font-display)' }}>Add a stop</Typography>
        <Typography variant="body2" color="text.secondary">Nearby {itinerary.arena_name}</Typography>
      </DialogTitle>
      <DialogContent sx={{ pt: 2 }}>
        {addError && <Alert severity="error" onClose={() => setAddError('')} sx={{ mb: 2 }}>{addError}</Alert>}
        {/* Day selector */}
        <Box sx={{ display: 'flex', gap: 1, mb: 2, alignItems: 'center', flexWrap: 'wrap' }}>
          <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>Add to:</Typography>
          <ToggleButtonGroup value={day} exclusive onChange={(_, v) => v && setDay(v)} size="small"
            sx={{ flexWrap: 'wrap', '& .MuiToggleButton-root': { px: 2, fontSize: '0.75rem', fontWeight: 700,
              '&.Mui-selected': { background: '#2c666e', color: '#ffffff', borderColor: '#0a090c', '&:hover': { background: '#07393c' } } } }}>
            {tripDayNumbers(days).map(d => (
              <ToggleButton key={d} value={d}>Day {d}</ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Box>

        {/* Where to search */}
        <Box component="form" sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}
          onSubmit={e => { e.preventDefault(); setKeyword(keywordInput.trim()); }}>
          <TextField select size="small" label="Search near" value={center} onChange={e => setCenter(e.target.value)}
            sx={{ flex: '2 1 180px' }}>
            <MenuItem value={ARENA}>🏟️ {itinerary.arena_name}</MenuItem>
            {tripStops.map(s => (
              <MenuItem key={s.id} value={String(s.id)}>Day {s.day} · {s.name}</MenuItem>
            ))}
          </TextField>
          <TextField select size="small" label="Within" value={radius} onChange={e => setRadius(Number(e.target.value))}
            sx={{ flex: '1 1 90px' }}>
            {SEARCH_RADII.map(r => <MenuItem key={r} value={r}>{r / 1000} km</MenuItem>)}
          </TextField>
          <TextField size="small" label="Keyword" value={keywordInput} onChange={e => setKeywordInput(e.target.value)}
            onBlur={() => setKeyword(keywordInput.trim())} placeholder="e.g. pizza, castle"
            slotProps={maxLengthProps(MAX_LENGTH.keyword)} sx={{ flex: '2 1 160px' }} />
        </Box>

        {/* Place type filter */}
        <Box sx={{ display: 'flex', gap: 0.75, mb: 2, flexWrap: 'wrap' }}>
          {PLACE_TYPES.map(pt => (
            <Chip key={pt.key} label={`${pt.icon} ${pt.label}`} size="small" clickable
              onClick={() => setPlaceType(pt.key)}
              sx={{ fontSize: '0.72rem', fontWeight: 600,
                background: placeType === pt.key ? 'rgba(0,212,170,0.15)' : 'rgba(240,237,232,0.06)',
                color: placeType === pt.key ? 'secondary.main' : 'text.secondary',
                border: placeType === pt.key ? '1px solid rgba(0,212,170,0.35)' : '1px solid transparent' }} />
          ))}
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress color="secondary" size={24} />
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {places.slice(0, 10).map(place => (
              <Box key={place.place_id} sx={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                p: 1.5, borderRadius: 1, border: '1px solid rgba(240,237,232,0.07)',
                background: '#ffffff',
              }}>
                <Box sx={{ flex: 1, minWidth: 0, mr: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.85rem' }} noWrap>{place.name}</Typography>
                  <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>{place.address}</Typography>
                  {place.rating && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25, mt: 0.25 }}>
                      <StarIcon sx={{ fontSize: 11, color: 'var(--color-gold)' }} />
                      <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'var(--color-gold)', fontWeight: 700 }}>{place.rating}</Typography>
                    </Box>
                  )}
                </Box>
                <Button size="small" variant="outlined" color="secondary"
                  onClick={() => handleAdd(place)}
                  disabled={adding === place.place_id}
                  sx={{ fontSize: '0.72rem', minWidth: 64, flexShrink: 0 }}>
                  {adding === place.place_id ? <CircularProgress size={14} color="inherit" /> : '+ Add'}
                </Button>
              </Box>
            ))}
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button onClick={onClose} color="inherit">Done</Button>
      </DialogActions>
    </Dialog>
  );
}
