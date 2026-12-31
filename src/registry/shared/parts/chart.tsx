/** 1,234 or, compact, 1.2K / 3.4M (written out, so server and browser match). */
export function formatNumber(value: number, { prefix = "", suffix = "", compact = false } = {}) {
  const units: [number, string][] = [[1e9, "B"], [1e6, "M"], [1e3, "K"]];
  const unit = compact ? units.find(([size]) => Math.abs(value) >= size) : undefined;
  const number = unit ? `${Number((value / unit[0]).toFixed(1))}${unit[1]}` : value.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return `${prefix}${number}${suffix}`;
}

/** "Show data": every value in a real table, for anyone who'd rather read than look. */
export function ChartData({ caption, columns, rows, mutedColor, lineColor }: { caption: string; columns: string[]; rows: string[][]; mutedColor: string; lineColor: string }) {
  return (
    <details className="mt-3 text-sm">
      <summary className="cursor-pointer select-none" style={{ color: mutedColor }}>
        Show data
      </summary>
      <table className="mt-2 w-full border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr style={{ color: mutedColor }}>
            {columns.map((column, index) => (
              <th key={index} scope="col" className={`py-1 pr-4 font-medium ${index ? "text-right" : ""}`}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-t" style={{ borderColor: lineColor }}>
              <th scope="row" className="py-1 pr-4 font-normal">
                {row[0]}
              </th>
              {row.slice(1).map((cell, index) => (
                <td key={index} className="py-1 pr-4 text-right tabular-nums">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}
