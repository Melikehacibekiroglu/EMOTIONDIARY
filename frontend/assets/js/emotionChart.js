/**
 * Weekly Emotion Chart Implementation
 * Uses Canvas API to draw a line chart with animation.
 */

const chartConfig = {
    days: [], // Will be populated dynamically
    scores: [], // Will be populated dynamically
    colors: {
        line: '#6366F1', // Indigo-500
        point: '#4F46E5', // Indigo-600
        grid: '#E5E7EB', // Gray-200
        text: '#6B7280'  // Gray-500
    },
    animationDuration: 800 // ms
};

let animationStartTime = null;

let chartInitialized = false;

async function initEmotionChart() {
    if (chartInitialized) return; // Prevent double init

    const canvas = document.getElementById('weeklyEmotionChart');
    if (!canvas) return;

    await fetchWeeklyData();

    const wrapper = document.getElementById('weekly-emotion-wrapper');

    // Resize observer to handle responsiveness
    const resizeObserver = new ResizeObserver(() => {
        resizeCanvas(canvas, wrapper);
        // Re-draw without animation on resize for better UX, or reset animation
        drawChart(canvas, 1);
    });
    resizeObserver.observe(wrapper);

    // Initial sizing
    resizeCanvas(canvas, wrapper);

    // Start animation
    requestAnimationFrame((timestamp) => animateChart(timestamp, canvas));

    chartInitialized = true;
}

// Function to force refresh data and redraw
async function refreshEmotionChart() {
    console.log("Refreshing emotion chart data...");
    await fetchWeeklyData();
    const canvas = document.getElementById('weeklyEmotionChart');
    if (canvas) {
        drawChart(canvas, 1); // Redraw with full progress (no animation or quick animation)
    }
}

async function fetchWeeklyData() {
    const API_BASE = 'http://localhost:5073';
    const token = localStorage.getItem('authToken');

    if (!token) {
        console.warn("No auth token found, using default data for chart.");
        setDefaultData();
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/api/entries/recent?days=7&_t=${Date.now()}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            const entries = await response.json();
            processEntries(entries);
        } else {
            console.error("Failed to fetch chart data");
            setDefaultData();
        }
    } catch (error) {
        console.error("Error fetching chart data:", error);
        setDefaultData();
    }
}

function setDefaultData() {
    chartConfig.days = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
    chartConfig.scores = [0, 0, 0, 0, 0, 0, 0];
}

function processEntries(entries) {
    const days = [];
    const scores = [];
    const today = new Date();
    const dayNames = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];

    // Check if moodsConfig is available
    if (!window.moodsConfig) {
        console.warn("moodsConfig not found, chart may defaults");
    }

    // Generate last 7 days (including today)
    for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);

        // Label
        days.push(dayNames[d.getDay()]);

        // Find entry for this day
        // Assuming entries have 'entryDate' in ISO format
        const dateStr = d.toISOString().split('T')[0];
        const entry = entries.find(e => e.entryDate.startsWith(dateStr));

        if (entry) {
            // Find score from config
            let score = 5; // Default neutral
            if (window.moodsConfig) {
                const config = window.moodsConfig.find(m => m.id === entry.mood);
                if (config) {
                    score = config.score;
                }
            } else {
                // Fallback old logic if config missing
                score = (entry.mood / 16) * 10;
            }
            scores.push(score);
        } else {
            scores.push(0); // No entry
        }
    }

    chartConfig.days = days;
    chartConfig.scores = scores;
}

function resizeCanvas(canvas, wrapper) {
    // Get the computed style to account for padding
    const computedStyle = getComputedStyle(wrapper);
    const paddingLeft = parseFloat(computedStyle.paddingLeft);
    const paddingRight = parseFloat(computedStyle.paddingRight);

    // Calculate available width
    const width = wrapper.clientWidth - paddingLeft - paddingRight;
    const height = 320; // Fixed height for the chart area

    // DPI Fix
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
}

function animateChart(timestamp, canvas) {
    if (!animationStartTime) animationStartTime = timestamp;
    const elapsed = timestamp - animationStartTime;
    const progress = Math.min(elapsed / chartConfig.animationDuration, 1);

    // Ease out function for smoother animation
    const easeProgress = 1 - Math.pow(1 - progress, 3);

    drawChart(canvas, easeProgress);

    if (progress < 1) {
        requestAnimationFrame((ts) => animateChart(ts, canvas));
    }
}

function drawChart(canvas, progress) {
    const ctx = canvas.getContext('2d');
    const width = canvas.width / (window.devicePixelRatio || 1);
    const height = canvas.height / (window.devicePixelRatio || 1);

    // Layout Constants
    const chartState = {
        paddingTop: 30,
        paddingBottom: 70, // Increased for labels
        paddingLeft: 20,   // Prevent edge clipping
        paddingRight: 20,
        width: width,
        height: height,
        chartHeight: height - 100, // height - (top + bottom) effectively
        drawingBottomY: height - 70 // The y-value where score 0 sits
    };

    // Recalculate working area
    // Drawing area height = height - paddingTop - paddingBottom
    // We map score (0-10) to this height.
    // y = drawingBottomY - (score/10 * drawingAreaHeight)

    ctx.clearRect(0, 0, width, height);

    drawGrid(ctx, chartState);
    drawLabels(ctx, chartState);
    drawTrendLine(ctx, chartState);
    drawLine(ctx, chartState, progress);
    drawPoints(ctx, chartState, progress);
    drawBestWorstHighlight(ctx, chartState);
}

function getPointCoordinates(index, score, state) {
    const drawingHeight = state.height - state.paddingTop - state.paddingBottom;
    const stepX = (state.width - state.paddingLeft - state.paddingRight) / (chartConfig.days.length - 1);

    const x = state.paddingLeft + (index * stepX);
    const y = state.drawingBottomY - (score / 10 * drawingHeight);
    return { x, y };
}

function drawGrid(ctx, state) {
    ctx.beginPath();
    ctx.strokeStyle = chartConfig.colors.grid;
    ctx.lineWidth = 1;
    ctx.setLineDash([]);

    // Draw 5 horizontal lines (0, 2.5, 5, 7.5, 10 scale)
    const drawingHeight = state.height - state.paddingTop - state.paddingBottom;

    for (let i = 0; i <= 4; i++) {
        const y = state.drawingBottomY - (i * (drawingHeight / 4));
        ctx.moveTo(state.paddingLeft, y);
        ctx.lineTo(state.width - state.paddingRight, y);
    }
    ctx.stroke();
}

function drawLabels(ctx, state) {
    ctx.fillStyle = chartConfig.colors.text;
    ctx.font = '13px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const stepX = (state.width - state.paddingLeft - state.paddingRight) / (chartConfig.days.length - 1);

    chartConfig.days.forEach((day, index) => {
        const x = state.paddingLeft + (index * stepX);
        const y = state.height - 35; // Position in the bottom padding area
        ctx.fillText(day, x, y);
    });
}

function drawLine(ctx, state, progress) {
    ctx.beginPath();
    ctx.strokeStyle = chartConfig.colors.line;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([]);

    const maxDrawX = state.paddingLeft + ((state.width - state.paddingLeft - state.paddingRight) * progress);
    let firstPoint = true;

    for (let i = 0; i < chartConfig.days.length - 1; i++) {
        const p1 = getPointCoordinates(i, chartConfig.scores[i], state);
        const p2 = getPointCoordinates(i + 1, chartConfig.scores[i + 1], state);

        if (p1.x > maxDrawX) break;

        if (firstPoint) {
            ctx.moveTo(p1.x, p1.y);
            firstPoint = false;
        }

        if (p2.x <= maxDrawX) {
            ctx.lineTo(p2.x, p2.y);
        } else {
            // Intersection
            const segmentProgress = (maxDrawX - p1.x) / (p2.x - p1.x);
            const yInter = p1.y + (p2.y - p1.y) * segmentProgress;
            ctx.lineTo(maxDrawX, yInter);
        }
    }
    ctx.stroke();

    // Gradient Fill
    if (progress > 0) {
        ctx.lineTo(Math.min(state.width - state.paddingRight, maxDrawX), state.drawingBottomY);
        ctx.lineTo(state.paddingLeft, state.drawingBottomY);
        ctx.closePath();

        const drawingHeight = state.height - state.paddingTop - state.paddingBottom;
        const gradient = ctx.createLinearGradient(0, state.drawingBottomY - drawingHeight, 0, state.drawingBottomY);
        gradient.addColorStop(0, 'rgba(99, 102, 241, 0.2)');
        gradient.addColorStop(1, 'rgba(99, 102, 241, 0)');
        ctx.fillStyle = gradient;
        ctx.fill();
    }
}

function drawPoints(ctx, state, progress) {
    const maxDrawX = state.paddingLeft + ((state.width - state.paddingLeft - state.paddingRight) * progress);

    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = chartConfig.colors.point;
    ctx.lineWidth = 2;

    chartConfig.scores.forEach((score, index) => {
        const p = getPointCoordinates(index, score, state);

        if (p.x <= maxDrawX) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
    });
}

function drawBestWorstHighlight(ctx, state) {
    if (chartConfig.scores.length === 0) return;

    const maxScore = Math.max(...chartConfig.scores);
    const minScore = Math.min(...chartConfig.scores);

    if (maxScore === 0 && minScore === 0) return;

    const maxIndex = chartConfig.scores.indexOf(maxScore);
    const minIndex = chartConfig.scores.indexOf(minScore);

    const drawHighlight = (index, score, color, label, isBest) => {
        const p = getPointCoordinates(index, score, state);

        // Glow
        ctx.beginPath();
        ctx.fillStyle = isBest ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)';
        ctx.arc(p.x, p.y, 12, 0, Math.PI * 2);
        ctx.fill();

        // Point
        ctx.beginPath();
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = isBest ? '#22C55E' : '#EF4444';
        ctx.lineWidth = 2;
        ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Label
        ctx.fillStyle = isBest ? '#15803D' : '#B91C1C';
        ctx.font = 'bold 11px Inter, sans-serif';
        ctx.textAlign = 'center';

        const labelY = isBest ? p.y - 20 : p.y + 25;
        ctx.fillText(label, p.x, labelY);
    };

    if (minIndex !== -1) drawHighlight(minIndex, minScore, '#EF4444', 'En zor gün', false);
    if (maxIndex !== -1 && maxIndex !== minIndex) drawHighlight(maxIndex, maxScore, '#22C55E', 'En iyi gün', true);
    if (maxIndex === minIndex && maxScore > 0) drawHighlight(maxIndex, maxScore, '#22C55E', 'En iyi gün', true);
}

function drawTrendLine(ctx, state) {
    if (chartConfig.scores.length < 2) return;

    const p1 = getPointCoordinates(0, chartConfig.scores[0], state);
    const pLast = getPointCoordinates(chartConfig.scores.length - 1, chartConfig.scores[chartConfig.scores.length - 1], state);

    ctx.beginPath();
    ctx.strokeStyle = 'rgba(156, 163, 175, 0.4)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]); // Dashed line for better style
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(pLast.x, pLast.y);
    ctx.stroke();
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', initEmotionChart);

// Export for module usage if needed, or just attach to window
window.initEmotionChart = initEmotionChart;
window.refreshEmotionChart = refreshEmotionChart;
