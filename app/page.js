"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AppBar,
  Box,
  Card,
  CardContent,
  Chip,
  Container,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Tab,
  Tabs,
  TextField,
  Toolbar,
  Typography,
  Stack,
} from "@mui/material";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import FilterListIcon from "@mui/icons-material/FilterList";
import InboxIcon from "@mui/icons-material/Inbox";

const mockNotifications = [
  {
    id: 1,
    type: "Placement",
    message: "Google campus hiring drive announced.",
    timestamp: "2026-06-09T09:00:00",
  },
  {
    id: 2,
    type: "Result",
    message: "Semester 6 results have been published.",
    timestamp: "2026-06-08T11:00:00",
  },
  {
    id: 3,
    type: "Event",
    message: "AI workshop scheduled for Friday.",
    timestamp: "2026-06-07T14:00:00",
  },
  {
    id: 4,
    type: "Placement",
    message: "Microsoft internship registrations open.",
    timestamp: "2026-06-06T10:00:00",
  },
  {
    id: 5,
    type: "Result",
    message: "Internal assessment marks uploaded.",
    timestamp: "2026-06-05T12:00:00",
  },
  {
    id: 6,
    type: "Event",
    message: "Hackathon registrations now live.",
    timestamp: "2026-06-04T15:00:00",
  },
  {
    id: 7,
    type: "Placement",
    message: "Amazon pre-placement talk tomorrow.",
    timestamp: "2026-06-03T09:30:00",
  },
  {
    id: 8,
    type: "Result",
    message: "Revaluation results announced.",
    timestamp: "2026-06-02T16:00:00",
  },
  {
    id: 9,
    type: "Event",
    message: "Sports fest opening ceremony this weekend.",
    timestamp: "2026-06-01T08:00:00",
  },
  {
    id: 10,
    type: "Placement",
    message: "TCS recruitment process begins next week.",
    timestamp: "2026-05-31T13:00:00",
  },
  {
    id: 11,
    type: "Result",
    message: "Placement aptitude test scores available.",
    timestamp: "2026-05-30T10:30:00",
  },
  {
    id: 12,
    type: "Event",
    message: "Guest lecture on cloud computing.",
    timestamp: "2026-05-29T17:00:00",
  },
];

const typeWeights = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

const typeColors = {
  Placement: "warning",
  Result: "info",
  Event: "secondary",
};

export default function Page() {
  const [notifications, setNotifications] = useState([]);
  const [tab, setTab] = useState(0);
  const [filterType, setFilterType] = useState("All");
  const [topN, setTopN] = useState(5);
  const [seenMap, setSeenMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    fetch("http://4.224.186.213/evaluation-service/notifications", {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch notifications");
        return res.json();
      })
      .then((data) => {
        const payload = Array.isArray(data) && data.length > 0 ? data : mockNotifications;
        setNotifications(payload);
      })
      .catch(() => {
        setError(true);
        setNotifications(mockNotifications);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  const visibleNotifications = useMemo(() => {
    const list = filterType === "All"
      ? notifications
      : notifications.filter((notification) => notification.type === filterType);

    return list.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }, [notifications, filterType]);

  const priorityNotifications = useMemo(() => {
    return [...notifications]
      .sort((a, b) => {
        const weightDiff = typeWeights[b.type] - typeWeights[a.type];
        if (weightDiff !== 0) return weightDiff;
        return new Date(b.timestamp) - new Date(a.timestamp);
      })
      .slice(0, Math.max(1, Number(topN)));
  }, [notifications, topN]);

  const totalNotifications = notifications.length;
  const unreadCount = notifications.filter((item) => !seenMap[item.id]).length;
  const activeNotifications = tab === 0 ? visibleNotifications.length : priorityNotifications.length;

  const handleNotificationClick = (id) => {
    setSeenMap((prev) => ({ ...prev, [id]: true }));
  };

  const handleTopNChange = (event) => {
    const value = Number(event.target.value);
    setTopN(isNaN(value) || value < 1 ? 1 : value);
  };

  const NotificationCard = ({ notification }) => {
    const isSeen = Boolean(seenMap[notification.id]);
    return (
      <Card
        elevation={4}
        sx={{
          cursor: "pointer",
          transition: "transform 0.18s ease, box-shadow 0.18s ease",
          '&:hover': {
            transform: "translateY(-4px)",
            boxShadow: 6,
          },
        }}
        onClick={() => handleNotificationClick(notification.id)}
      >
        <CardContent>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
            <Box>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                {notification.type}
              </Typography>
              <Typography variant="h6" sx={{ mb: 1 }}>
                {notification.message}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {new Date(notification.timestamp).toLocaleString()}
              </Typography>
            </Box>

            <Stack spacing={1} alignItems="flex-end">
              <Chip
                label={isSeen ? "Seen" : "New"}
                color={isSeen ? "success" : "error"}
                size="small"
              />
              <Chip
                label={notification.type}
                color={typeColors[notification.type] || "default"}
                size="small"
              />
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    );
  };

  const tabContent = tab === 0 ? visibleNotifications : priorityNotifications;

  return (
    <Box sx={{ bgcolor: "#f4f6fb", minHeight: "100vh" }}>
      <AppBar position="static" color="primary" elevation={2}>
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ py: 1.5 }}>
            <NotificationsActiveIcon sx={{ mr: 1.5, fontSize: 28 }} />
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="h6" component="div" sx={{ fontWeight: 700 }}>
                Campus Notification Dashboard
              </Typography>
              <Typography variant="body2" color="inherit" sx={{ opacity: 0.85 }}>
                Centralized alert center for placement, result, and event updates.
              </Typography>
            </Box>
            <Chip label={`Total: ${totalNotifications}`} color="secondary" sx={{ mr: 1 }} />
            <Chip label={`Unread: ${unreadCount}`} color="error" />
          </Toolbar>
        </Container>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Paper sx={{ p: 3, mb: 3, borderRadius: 3 }} elevation={4}>
              <Stack direction={{ xs: "column", sm: "row" }} alignItems="flex-start" justifyContent="space-between" spacing={3}>
                <Box>
                  <Typography variant="h5" fontWeight={700} gutterBottom>
                    Dashboard Overview
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    Explore the latest campus updates, categorize notifications by type, and surface the highest priority alerts.
                  </Typography>
                </Box>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Chip icon={<InboxIcon />} label={`Showing ${activeNotifications} notifications`} color="info" />
                  <Chip icon={<FilterListIcon />} label={filterType === "All" ? "All types" : filterType} color="warning" />
                </Stack>
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3, borderRadius: 3 }} elevation={4}>
              <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                Snapshot
              </Typography>
              <Stack spacing={2}>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: "background.paper" }}>
                  <Typography variant="body2" color="text.secondary">
                    Active Tab
                  </Typography>
                  <Typography variant="h6">
                    {tab === 0 ? "All Notifications" : "Priority Inbox"}
                  </Typography>
                </Paper>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: "background.paper" }}>
                  <Typography variant="body2" color="text.secondary">
                    Top priority count
                  </Typography>
                  <Typography variant="h6">{topN}</Typography>
                </Paper>
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12}>
            <Paper sx={{ p: 2, borderRadius: 3 }} elevation={4}>
              <Tabs
                value={tab}
                onChange={(event, value) => setTab(value)}
                indicatorColor="secondary"
                textColor="secondary"
                variant="scrollable"
                scrollButtons="auto"
                sx={{ mb: 3 }}
              >
                <Tab label="All Notifications" />
                <Tab label="Priority Inbox" />
              </Tabs>

              <Grid container spacing={3} alignItems="center" sx={{ mb: 3 }}>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Filter By Type</InputLabel>
                    <Select value={filterType} label="Filter By Type" onChange={(event) => setFilterType(event.target.value)}>
                      <MenuItem value="All">All</MenuItem>
                      <MenuItem value="Placement">Placement</MenuItem>
                      <MenuItem value="Result">Result</MenuItem>
                      <MenuItem value="Event">Event</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Top N Notifications"
                    value={topN}
                    onChange={handleTopNChange}
                    inputProps={{ min: 1 }}
                    disabled={tab === 0}
                  />
                </Grid>
              </Grid>

              {loading ? (
                <Paper sx={{ p: 4, textAlign: "center", borderRadius: 3 }}>
                  <Typography variant="h6">Loading notifications�</Typography>
                </Paper>
              ) : (
                <Grid container spacing={3}>
                  {error && (
                    <Grid item xs={12}>
                      <Paper sx={{ p: 2, bgcolor: "rgba(255, 230, 230, 0.8)", borderRadius: 2 }}>
                        <Typography variant="body2" color="error">
                          Unable to fetch live notifications. Mock data is displayed instead.
                        </Typography>
                      </Paper>
                    </Grid>
                  )}

                  {tabContent.length === 0 ? (
                    <Grid item xs={12}>
                      <Paper sx={{ p: 4, textAlign: "center", borderRadius: 3 }}>
                        <Typography variant="h6">No notifications available.</Typography>
                        <Typography variant="body2" color="text.secondary">
                          Try selecting a different filter or adjusting the Top N value.
                        </Typography>
                      </Paper>
                    </Grid>
                  ) : (
                    tabContent.map((notification) => (
                      <Grid key={notification.id} item xs={12} sm={6} md={4}>
                        <NotificationCard notification={notification} />
                      </Grid>
                    ))
                  )}
                </Grid>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
