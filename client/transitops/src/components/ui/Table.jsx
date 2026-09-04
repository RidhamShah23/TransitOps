import React from 'react';
import StatusBadge from '../StatusBadge';

const Table = ({ columns, data, emptyMessage = "No records found." }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center bg-white rounded-3xl border border-[var(--card-border)] shadow-sm">
        <div className="w-16 h-16 rounded-2xl bg-[var(--background)] flex items-center justify-center mb-4 text-[var(--text-muted)]">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-[var(--text-main)]">{emptyMessage}</h3>
        <p className="text-sm text-[var(--text-muted)] mt-1">Try adjusting your filters or search query.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden bg-white rounded-3xl border border-[var(--card-border)] shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-[var(--background)]/50 border-b border-[var(--card-border)]">
              {columns.map((column) => (
                <th
                  key={column.accessor}
                  className="px-6 py-4 text-left text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider"
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--card-border)]">
            {data.map((row, index) => (
              <tr
                key={row._id || index}
                className="hover:bg-[var(--background)]/30 transition-colors group"
              >
                {columns.map((column) => (
                  <td key={column.accessor} className="px-6 py-4 text-sm text-[var(--text-main)]">
                    {column.accessor === 'status' ? (
                      <StatusBadge status={row.status} />
                    ) : column.render ? (
                      column.render(row)
                    ) : (
                      row[column.accessor]
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Table;
