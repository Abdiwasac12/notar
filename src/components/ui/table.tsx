import React from "react";

const Table = <T extends { id: string | number }>({
  columns,
  renderRow,
  data,
}: {
  columns: { header: string; accessor: string; className?: string }[];
  renderRow: (item: T, index: number) => React.ReactNode;
  data: T[];
}) => {
  return (
    <table className="w-full">
      <thead>
        <tr className="text-left text-sm text-gray-500">
          {columns.map((col) => (
            <th
              key={col.accessor}
              className={`p-4 font-medium ${col.className}`}
            >
              {col.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>{data.map((item, index) => renderRow(item, index))}</tbody>
    </table>
  );
};

export default Table;
