'use client';
import { useEffect, useState } from 'react';
import { Box, Typography, Container, Tab, Tabs, Badge, Chip, CircularProgress, Card, CardContent, TextField, MenuItem } from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import StarIcon from '@mui/icons-material/Star';

const MOCK = [
  { ID: '1', Type: 'Placement', Message: 'Google hiring drive on July 10', Timestamp: '2026-04-22 17:51:30' },
  { ID: '2', Type: 'Placement', Message: 'Microsoft internship openings', Timestamp: '2026-04-22 17:50:00' },
  { ID: '3', Type: 'Result', Message: 'Mid-sem results declared', Timestamp: '2026-04-22 17:49:00' },
  { ID: '4', Type: 'Result', Message: 'Project review marks out', Timestamp: '2026-04-22 17:48:00' },
  { ID: '5', Type: 'Event', Message: 'Tech-fest registration open', Timestamp: '2026-04-22 17:47:00' },
  { ID: '6', Type: 'Event', Message: 'Farewell ceremony tomorrow', Timestamp: '2026-04-22 17:46:00' },
  { ID: '7', Type: 'Placement', Message: 'Amazon off-campus drive', Timestamp: '2026-04-22 17:45:00' },
  { ID: '8', Type: 'Result', Message: 'External exam results out', Timestamp: '2026-04-22 17:44:00' },
  { ID: '9', Type: 'Event', Message: 'Cultural night next Friday', Timestamp: '2026-04-22 17:43:00' },
  { ID: '10', Type: 'Placement', Message: 'CSX Corporation hiring', Timestamp: '2026-04-22 17:42:00' },
  { ID: '11', Type: 'Result', Message: 'Advanced Micro Devices result', Timestamp: '2026-04-22 17:41:00' },
  { ID: '12', Type: 'Event', Message: 'Sports day announced', Timestamp: '2026-04-22 17:40:00' },
];

const TYPE_WEIGHT = { Placement: 3, Result: 2, Event: 1 };

export default function Home() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState(0);
  const [filter, setFilter] = useState('All');
  const [seen, setSeen] = useState([]);
  const [topN, setTopN] = useState(10);

  useEffect(() => {
    setTimeout(() => {
      setNotifications(MOCK);
      setLoading(false);
    }, 500);
  }, []);

  const markSeen = (id) => {
    if (!seen.includes(id)) setSeen([...seen, id]);
  };

  const getPriority = (n) => {
    const weight = TYPE_WEIGHT[n.Type] || 0;
    const recency = new Date(n.Timestamp).getTime();
    return weight * 1e13 + recency;
  };

  const filtered = filter === 'All' ? notifications : notifications.filter(n => n.Type === filter);
  const priority = [...notifications].sort((a, b) => getPriority(b) - getPriority(a)).slice(0, topN);

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <NotificationsIcon color="primary" fontSize="large" />
        <Typography variant="h4" fontWeight={600}>Campus Notifications</Typography>
      </Box>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
        <Tab label={
          <Badge badgeContent={notifications.filter(n => !seen.includes(n.ID)).length} color="error">
            <Box sx={{ pr: 1 }}>All Notifications</Box>
          </Badge>
        } />
        <Tab label={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <StarIcon fontSize="small" />Priority Inbox
          </Box>
        } />
      </Tabs>

      {loading ? <CircularProgress /> : (
        <>
          {tab === 0 && (
            <>
              <TextField select label="Filter by Type" value={filter} onChange={e => setFilter(e.target.value)} size="small" sx={{ mb: 2, minWidth: 180 }}>
                {['All', 'Placement', 'Result', 'Event'].map(t => (
                  <MenuItem key={t} value={t}>{t}</MenuItem>
                ))}
              </TextField>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {filtered.map(n => (
                  <Card key={n.ID} onClick={() => markSeen(n.ID)} sx={{ cursor: 'pointer', border: seen.includes(n.ID) ? '1px solid #ccc' : '2px solid #1976d2', opacity: seen.includes(n.ID) ? 0.7 : 1 }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography fontWeight={600}>{n.Message}</Typography>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Chip label={n.Type} color={n.Type === 'Placement' ? 'success' : n.Type === 'Result' ? 'warning' : 'info'} size="small" />
                          {!seen.includes(n.ID) && <Chip label="New" color="error" size="small" />}
                        </Box>
                      </Box>
                      <Typography variant="caption" color="text.secondary">{new Date(n.Timestamp).toLocaleString()}</Typography>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            </>
          )}

          {tab === 1 && (
            <>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Typography>Top</Typography>
                <TextField type="number" value={topN} onChange={e => setTopN(Number(e.target.value))} size="small" sx={{ width: 80 }} inputProps={{ min: 1, max: 50 }} />
                <Typography>notifications by priority</Typography>
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {priority.map((n, i) => (
                  <Card key={n.ID} onClick={() => markSeen(n.ID)} sx={{ cursor: 'pointer', border: '1px solid #ccc' }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography fontWeight={700} color="primary">#{i + 1}</Typography>
                          <Typography fontWeight={600}>{n.Message}</Typography>
                        </Box>
                        <Chip label={n.Type} color={n.Type === 'Placement' ? 'success' : n.Type === 'Result' ? 'warning' : 'info'} size="small" />
                      </Box>
                      <Typography variant="caption" color="text.secondary">{new Date(n.Timestamp).toLocaleString()}</Typography>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            </>
          )}
        </>
      )}
    </Container>
  );
}