const formatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: '2-digit',
  year: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export function ProblemTimestamp({ timestamp, label }: { timestamp: string; label: string }) {
  const parts = Object.fromEntries(
    formatter.formatToParts(new Date(timestamp)).map(({ type, value }) => [type, value]),
  );
  return (
    <p className="text-sm text-muted">
      {label}{' '}
      <time dateTime={timestamp}>
        {parts.day}-{parts.month}-{parts.year} {parts.hour}:{parts.minute}
      </time>
    </p>
  );
}
