import type { GrammarTable as Table } from '@englishpath/domain'
import { Emphasis } from './Emphasis'

const CELL = 'px-3 py-3 first:pl-0 last:pr-0 sm:px-4'

export function GrammarTable({ table }: { table: Table }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse border-b text-left">
        {table.caption && (
          <caption className="pb-2 text-left font-serif text-lg font-semibold">
            {table.caption}
          </caption>
        )}
        <thead className="text-sm">
          <tr className="border-y-2 border-foreground">
            {table.head.map((cell) => (
              <th key={cell} scope="col" className={`${CELL} font-semibold`}>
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
                    className={`${CELL} font-semibold`}
                  >
                    <Emphasis text={cell} />
                  </th>
                ) : (
                  <td key={index} className={CELL}>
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
