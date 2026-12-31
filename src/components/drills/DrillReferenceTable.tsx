// 드릴에서 참고하는 표(시·분 읽기, 조수사, 지시어)를 접고 펴서 보여주는 컴포넌트
import { useState } from 'react';
import type { DrillTable } from '@/types/drill';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

interface DrillReferenceTableProps {
  table: DrillTable;
}

export function DrillReferenceTable({ table }: DrillReferenceTableProps) {
  const [open, setOpen] = useState(false);

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-ink">참고 표</h2>
        <Button type="button" size="sm" variant="ghost" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
          {open ? '접기' : '표 보기'}
        </Button>
      </div>
      {open && (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-max border-collapse text-left text-xs">
            <thead>
              <tr>
                {table.headers.map((header) => (
                  <th key={header} scope="col" className="border-b border-border px-2 py-2 font-bold text-muted">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row" className="border-b border-border/60 px-2 py-2 font-semibold text-ink">{row.label}</th>
                  {row.cells.map((cell, index) => (
                    <td key={`${row.label}-${index}`} className="border-b border-border/60 px-2 py-2 font-jp text-ink">{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
