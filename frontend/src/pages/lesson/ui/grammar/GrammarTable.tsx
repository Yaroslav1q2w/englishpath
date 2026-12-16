import type { GrammarTable as Table } from '@englishpath/domain'
import { Emphasis } from './Emphasis'

export function GrammarTable({ table }: { table: Table }) {
  return (
    <div className="overflow-x-auto rounded-xl border bg-card">
      <table className="w-full border-collapse text-left">
        {table.caption && (
          <caption className="border-b px-3 py-3 text-left font-semibold sm:px-5">
            {table.caption}
          </caption>
        )}
        <thead className="bg-secondary text-sm">
          <tr>
            {table.head.map((cell) => (
              <th
                key={cell}
                scope="col"
                className="px-3 py-3 font-semibold sm:px-5"
              >
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {table.rows.map((row) => (
            <tr key={row.join('|')} className="align-top">
              {row.map((cell, index) =>
                index === 0 ? (
                  <th
                    key={index}
                    scope="row"
                    className="px-3 py-3 font-medium sm:px-5"
                  >
                    <Emphasis text={cell} />
                  </th>
                ) : (
                  <td key={index} className="px-3 py-3 sm:px-5">
                    <Emphasis text={cell} />
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
