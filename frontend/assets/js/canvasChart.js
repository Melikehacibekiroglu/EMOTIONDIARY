/**
 * Helper to get current theme
 */
function getCurrentTheme() {
    const root = document.documentElement;
    const dataTheme = root.getAttribute("data-theme");
    return dataTheme === "dark" ? "dark" : "light";
}

/**
 * Renders a weekly mood chart using the native Canvas 2D API.
 * @param {CanvasRenderingContext2D} ctx - The canvas 2D context.
 */
export function renderWeeklyMoodChart(ctx, data = null) {
    if (!ctx) return;
    const canvas = ctx.canvas;
    const width = canvas.width;
    const height = canvas.height;

    // Sabit ve büyük padding
    const padding = 60;
    const maxMood = 5, minMood = 1;
    const usableHeight = height - padding * 2, usableWidth = width - padding * 2;
    const labels = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
    const values = data?.values || [2, 3, 4, 3, 5, 4, 3];
    const stepX = usableWidth / (labels.length - 1);

    // Theme
    const theme = getCurrentTheme();
    const isDark = theme === "dark";
    const palette = isDark
        ? { bg: "#1e293b", axis: "#64748b", line: "#38bdf8", point: "#38bdf8", label: "#f1f5f9", avg: "#f87171" }
        : { bg: "#f8fafc", axis: "#94a3b8", line: "#6366f1", point: "#6366f1", label: "#334155", avg: "#f59e42" };

    // Clear & background
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, width, height);

    // Axes
    ctx.strokeStyle = palette.axis;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();

    // Average line - REMOVED PER REQ
    // const avg = values.reduce((a, b) => a + b, 0) / values.length;
    // ... logic removed ...

    // Line chart
    ctx.strokeStyle = palette.line;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    values.forEach((mood, i) => {
        const x = padding + stepX * i;
        const y = height - padding - ((mood - minMood) / (maxMood - minMood)) * usableHeight;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Points & labels
    const minIdx = values.indexOf(Math.min(...values));
    const maxIdx = values.indexOf(Math.max(...values));
    values.forEach((mood, i) => {
        const x = padding + stepX * i;
        const y = height - padding - ((mood - minMood) / (maxMood - minMood)) * usableHeight;
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fillStyle = i === minIdx ? "#ef4444" : i === maxIdx ? "#22c55e" : palette.point;
        ctx.fill();
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Day label
        ctx.font = "14px Inter, system-ui, sans-serif";
        ctx.fillStyle = palette.label;
        ctx.textAlign = "center";
        ctx.fillText(labels[i], x, height - padding + 16);

        // Best/worst day label (panel dışına taşmasını engelle)
        if (i === minIdx) {
            ctx.font = "12px Inter, system-ui, sans-serif";
            ctx.fillStyle = "#ef4444";
            let labelY = y + 22;
            if (labelY > height - padding + 24) labelY = y - 22;
            ctx.fillText("En zor gün", x, labelY);
        }
        if (i === maxIdx) {
            ctx.font = "12px Inter, system-ui, sans-serif";
            ctx.fillStyle = "#22c55e";
            let labelY = y - 26;
            if (labelY < padding) labelY = y + 26;
            ctx.fillText("En iyi gün", x, labelY);
        }
    });

    // Tooltip (basic, can be improved with mouse events)
    // For advanced UX, use a transparent overlay div for tooltips.
}
