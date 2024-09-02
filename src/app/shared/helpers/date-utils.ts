export function getFormattedTime(time: string): string {
  const date = new Date(time);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function getFormattedDate(time: string): string {
  const date = new Date(time);
  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
}

export function getDuration(times: string[]): string {
  const startTime = new Date(times[0]);
  const endTime = new Date(times[1]);
  const durationMs = endTime.getTime() - startTime.getTime();
  const days = Math.floor(durationMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor(
    (durationMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
  );
  const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));

  let durationStr = '';
  if (days > 0) {
    durationStr += `${days}d `;
  }
  if (hours > 0) {
    durationStr += `${hours}h `;
  }
  durationStr += `${minutes}m`;

  return durationStr.trim();
}

// export function getFormattedTime(time: string): string {
//   const date = new Date(time);
//   return date.toISOString().split('T')[1].slice(0, 5);
// }

// export function getFormattedDate(time: string): string {
//   const date = new Date(time);
//   const utcDate = new Date(
//     date.getUTCFullYear(),
//     date.getUTCMonth(),
//     date.getUTCDate(),
//   );
//   return utcDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
// }

// export function getDuration(times: string[]): string {
//   const startTime = new Date(times[0]);
//   const endTime = new Date(times[1]);
//   const durationMs = endTime.getTime() - startTime.getTime();
//   const days = Math.floor(durationMs / (1000 * 60 * 60 * 24));
//   const hours = Math.floor(
//     (durationMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
//   );
//   const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));

//   return `${days}d ${hours}h ${minutes}m`;
// }
