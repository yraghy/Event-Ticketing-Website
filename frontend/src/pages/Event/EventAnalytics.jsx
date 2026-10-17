import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Box,
    CircularProgress,
    Alert,
    Paper,
    Grid,
    Card,
    CardContent,
} from '@mui/material';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import axios from '../../config/axios';
import { format } from 'date-fns';
import Icon from "../../components/Icon.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";

// Chart.js draws on a canvas, so it needs real colour values rather than CSS variables.
const CHART_COLORS = {
    light: { booked: '#ffb020', available: '#d8d3c8', text: '#5e5a52', grid: '#e2ded4', surface: '#ffffff' },
    dark: { booked: '#ffb020', available: '#3a3842', text: '#a7a39a', grid: '#2a2a30', surface: '#1a1a1f' },
};
const CHART_FONT = { family: '"IBM Plex Sans", system-ui, sans-serif' };
const formatMoney = (value) =>
    value.toLocaleString(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
);

const EventAnalytics = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [analytics, setAnalytics] = useState([]);
    const { theme } = useTheme();
    const colors = CHART_COLORS[theme] || CHART_COLORS.light;

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            setLoading(true);
            const response = await axios.get('/users/events/analytics');
            setAnalytics(response.data);
            setError(null);
        } catch (err) {
            console.error('Error fetching analytics:', err);
            setError(err.response?.data?.message || 'Failed to fetch analytics');
        } finally {
            setLoading(false);
        }
    };

    const prepareBarChartData = () => {
        const labels = analytics.map(event => event.eventName || 'Unnamed Event');
        const bookedTickets = analytics.map(
            event => Number(event.totalTickets || 0) - Number(event.remainingTickets || 0)
        );
        const availableTickets = analytics.map(event => Number(event.remainingTickets || 0));

        return {
            labels,
            datasets: [
                {
                    label: 'Booked tickets',
                    data: bookedTickets,
                    backgroundColor: colors.booked,
                    borderRadius: 6,
                    maxBarThickness: 36,
                },
                {
                    label: 'Available tickets',
                    data: availableTickets,
                    backgroundColor: colors.available,
                    borderRadius: 6,
                    maxBarThickness: 36,
                },
            ],
        };
    };

    const preparePieChartData = (event) => {
        const bookedTickets = Number(event.totalTickets || 0) - Number(event.remainingTickets || 0);
        const availableTickets = Number(event.remainingTickets || 0);

        return {
            labels: ['Booked', 'Available'],
            datasets: [
                {
                    data: [bookedTickets, availableTickets],
                    backgroundColor: [colors.booked, colors.available],
                    borderColor: colors.surface,
                    borderWidth: 3,
                },
            ],
        };
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Container sx={{ mt: 4 }}>
                <Alert severity="error">{error}</Alert>
            </Container>
        );
    }

    if (!analytics || analytics.length === 0) {
        return (
            <Container sx={{ mt: 4 }}>
                <Alert severity="info">No events data available for analytics.</Alert>
            </Container>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h4" gutterBottom>
                Event Analytics
            </Typography>

            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} md={4}>
                    <Card>
                        <CardContent>
                            <Typography variant="overline" color="text.secondary">
                                Total Events
                            </Typography>
                            <Typography variant="h3">
                                {analytics.length}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Card>
                        <CardContent>
                            <Typography variant="overline" color="text.secondary">
                                Total Revenue
                            </Typography>
                            <Typography variant="h3">
                                {formatMoney(analytics.reduce((sum, event) => {
                                    const soldTickets = Number(event.totalTickets || 0) - Number(event.remainingTickets || 0);
                                    const eventRevenue = soldTickets * Number(event.ticketPricing || 0);
                                    return sum + eventRevenue;
                                }, 0))}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Card>
                        <CardContent>
                            <Typography variant="overline" color="text.secondary">
                                Total Bookings
                            </Typography>
                            <Typography variant="h3">
                                {analytics.reduce((sum, event) => sum + Number(event.bookingsCount || 0), 0)}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Paper sx={{ p: 3, mb: 4 }}>
                <Typography variant="h6" gutterBottom>
                    Ticket Distribution Across Events
                </Typography>
                <Box sx={{ width: '100%', height: 400 }}>
                    <Bar
                        data={prepareBarChartData()}
                        options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                                legend: { position: 'top', align: 'end', labels: { color: colors.text, font: CHART_FONT, usePointStyle: true, pointStyle: 'circle', boxWidth: 8 } },
                            },
                            scales: {
                                x: { stacked: true, grid: { display: false }, border: { display: false }, ticks: { color: colors.text, font: CHART_FONT } },
                                y: { stacked: true, grid: { color: colors.grid }, border: { display: false }, ticks: { color: colors.text, font: CHART_FONT } },
                            },
                        }}
                    />
                </Box>
            </Paper>

            <Typography variant="h5" gutterBottom sx={{ mt: 4 }}>
                Individual Event Analytics
            </Typography>
            <Grid container spacing={3}>
                {analytics.map((event, index) => (
                    <Grid item xs={12} md={6} key={event.eventId || index}>
                        <Paper sx={{ p: 3 }}>
                            <Typography variant="h6" gutterBottom>
                                {event.eventName || 'Unnamed Event'}
                            </Typography>
                            <Box sx={{ mb: 2 }}>
                                <Typography variant="body2" color="text.secondary">
                                    <Icon name="calendar" className="inline-block h-4 w-4 mr-2 align-[-3px] opacity-80" />{format(new Date(event.date || new Date()), 'PPP')}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    <Icon name="pin" className="inline-block h-4 w-4 mr-2 align-[-3px] opacity-80" />{event.location || 'No location'}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    <Icon name="tag" className="inline-block h-4 w-4 mr-2 align-[-3px] opacity-80" />Revenue: {formatMoney((Number(event.totalTickets || 0) - Number(event.remainingTickets || 0)) * Number(event.ticketPricing || 0))}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    <Icon name="ticket" className="inline-block h-4 w-4 mr-2 align-[-3px] opacity-80" />Bookings: {Number(event.bookingsCount || 0)}
                                </Typography>
                            </Box>
                            <Box sx={{ height: 200 }}>
                                <Doughnut
                                    data={preparePieChartData(event)}
                                    options={{
                                        responsive: true,
                                        maintainAspectRatio: false,
                                        cutout: '68%',
                                        plugins: {
                                            legend: { position: 'right', labels: { color: colors.text, font: CHART_FONT, usePointStyle: true, pointStyle: 'circle', boxWidth: 8 } },
                                        },
                                    }}
                                />
                            </Box>
                        </Paper>
                    </Grid>
                ))}
            </Grid>
        </Container>
    );
};

export default EventAnalytics;
