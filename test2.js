let hourPnLChart = null;

// Use exitTime if present; else entryTime; else "00:00"
const getTradeHour = (t) => {
  const timeStr = (t.exitTime && t.exitTime.trim()) ? t.exitTime
                : (t.entryTime && t.entryTime.trim()) ? t.entryTime
                : "00:00";
  const hour = parseInt(timeStr.split(':')[0], 10);
  return Number.isFinite(hour) ? Math.min(Math.max(hour, 0), 23) : 0;
};

const aggregatePnLByHour = () => {
  const buckets = new Array(24).fill(0);
  trades.forEach(t => {
    const pnl = parseFloat(t.pnl) || 0;
    const h = getTradeHour(t);
    buckets[h] += pnl;
  });
  return buckets;
};

const renderHourlyPnL = () => {
  const canvas = document.getElementById('hourPnLChart');
  if (!canvas) return;

  if (hourPnLChart) hourPnLChart.destroy();

  const hourly = aggregatePnLByHour();
  const labels = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`);

  hourPnLChart = new Chart(canvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Net P&L',
        data: hourly,
        // no hard-coded colors here to keep it simple + consistent;
        // Chart.js will use default styling
        borderWidth: 0,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const v = ctx.parsed.y || 0;
              const sign = v >= 0 ? '+' : '';
              return `${sign}${v.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(255,255,255,0.03)', drawBorder: false },
          ticks: { color: '#64748b', font: { size: 10, weight: '600' } }
        },
        y: {
          grid: { color: 'rgba(255,255,255,0.03)', drawBorder: false },
          ticks: {
            color: '#64748b',
            font: { size: 10, weight: '600' },
            callback: (v) => '$' + Number(v).toLocaleString()
          }
        }
      }
    }
  });
};
