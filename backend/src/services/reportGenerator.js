function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatUtcDateTime(date, withSeconds = true) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return "N/A";
  }
  const iso = date.toISOString(); // YYYY-MM-DDTHH:MM:SS.sssZ
  return withSeconds ? iso.slice(0, 19).replace("T", " ") : iso.slice(0, 16).replace("T", " ");
}

export function formatDuration(startTime, endTime) {
  if (
    !(startTime instanceof Date) ||
    !(endTime instanceof Date) ||
    Number.isNaN(startTime.getTime()) ||
    Number.isNaN(endTime.getTime())
  ) {
    return "N/A";
  }

  const diffSeconds = Math.max(0, Math.floor((endTime.getTime() - startTime.getTime()) / 1000));
  const days = Math.floor(diffSeconds / 86400);
  const hours = Math.floor((diffSeconds % 86400) / 3600);
  const minutes = Math.floor((diffSeconds % 3600) / 60);
  const seconds = diffSeconds % 60;

  const hh = String(hours);
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");

  if (days > 0) {
    const dayLabel = days === 1 ? "1 day" : `${days} days`;
    return `${dayLabel}, ${hh}:${mm}:${ss}`;
  }
  return `${hh}:${mm}:${ss}`;
}

/**
 * Formats completed games into an HTML table report.
 */
export function formatReportAsHtml(gameList) {
  let rowsHtml = "";

  for (const game of gameList) {
    const gameId = game.id ?? "";
    const gameName = game.name ? escapeHtml(game.name) : "(Unnamed)";
    const startStr = formatUtcDateTime(game.start_time, true);
    const endStr = formatUtcDateTime(game.end_time, true);
    const duration = formatDuration(game.start_time, game.end_time);

    rowsHtml += `
            <tr>
                <td>${gameId}</td>
                <td>${gameName}</td>
                <td>${startStr}</td>
                <td>${endStr}</td>
                <td>${duration}</td>
            </tr>`;
  }

  if (gameList.length === 0) {
    rowsHtml = `
            <tr>
                <td colspan="5" class="empty" style="text-align: center; padding: 25px;">
                    Немає завершених ігор / No completed games yet.
                </td>
            </tr>`;
  }

  return `
    <html>
    <head>
        <meta charset="utf-8" />
        <title>Sudoku Reports</title>
        <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; margin: 40px; background: #f9f9f9; color: #333; }
            h1 { color: #222; }
            table { border-collapse: collapse; width: 100%; background: #fff; box-shadow: 0 2px 8px rgba(0,0,0,0.06); border-radius: 8px; overflow: hidden; }
            th, td { padding: 12px 16px; text-align: left; border-bottom: 1px solid #eee; }
            th { background-color: #ffd600; color: #222; font-weight: 600; }
            tr:hover { background-color: #fafafa; }
            .empty { color: #888; font-style: italic; }
        </style>
    </head>
    <body>
        <h1>Completed Games Report</h1>
        <table border='1'>
            <tr>
                <th>Game ID</th>
                <th>Name</th>
                <th>Start Time (UTC)</th>
                <th>End Time (UTC)</th>
                <th>Duration</th>
            </tr>
            ${rowsHtml}
        </table>
    </body>
    </html>`;
}

