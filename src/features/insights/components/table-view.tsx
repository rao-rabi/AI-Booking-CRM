type Props = { caption: string; headings: [string, string]; rows: [string, string][] };

/** The chart's numbers as a plain table, for screen readers and anyone who prefers figures. */
export function TableView({ caption, headings, rows }: Props) {
  return (
    <details className="group text-sm">
      <summary className="inline-flex h-10 cursor-pointer items-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50">
        View as table
      </summary>
      <div className="max-h-64 overflow-auto rounded-md border">
        <table className="w-full">
          <caption className="sr-only">{caption}</caption>
          <thead className="sticky top-0 bg-muted text-left">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium">
                {headings[0]}
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium">
                {headings[1]}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map(([label, value]) => (
              <tr key={label}>
                <td className="px-3 py-2">{label}</td>
                <td className="px-3 py-2 text-right tabular-nums">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
