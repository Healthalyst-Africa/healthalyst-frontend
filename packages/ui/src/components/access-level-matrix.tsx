"use client";

import { Fragment } from "react";
import { Card, CardContent } from "@okrenahealth/ui/primitives/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@okrenahealth/ui/primitives/table";
import { cn } from "@okrenahealth/ui/lib/utilities";
import type { AccessLevel } from "@okrenahealth/ui/types/access-level";
import type { StatusTone } from "@okrenahealth/ui/types/status-tone";

type AccessLevelMatrixColumn = {
  key: string;
  label: string;
  /**
   * A column nobody may change, such as a role the server keeps as a
   * template. Its marks are shown plainly rather than as controls.
   */
  readOnly?: boolean;
};

type AccessLevelMatrixGroup = {
  key: string;
  label: string;
  rows: readonly { key: string; label: string }[];
};

const LEVEL_TONE_CLASS_NAMES: Record<StatusTone, string> = {
  neutral: "border-border bg-muted text-muted-foreground",
  information:
    "border-status-information bg-background text-status-information",
  warning: "border-status-warning bg-background text-status-warning",
  highlight: "border-status-highlight bg-background text-status-highlight",
  positive: "border-status-positive bg-background text-status-positive",
  negative: "border-status-negative bg-background text-status-negative",
};

/**
 * What each column, such as a role, may do for each row, such as a
 * permission, as one of several levels. Pressing a cell moves it to the next
 * level; each cell names its row, column and level for assistive technology.
 */
export function AccessLevelMatrix({
  accessibleLabel,
  rowHeading,
  levels,
  columns,
  groups,
  values,
  disabled = false,
  onLevelChange,
}: {
  accessibleLabel: string;
  /** Heading above the row names, such as "Permission". */
  rowHeading: string;
  /** The levels in the order a press moves through them. */
  levels: readonly AccessLevel[];
  columns: readonly AccessLevelMatrixColumn[];
  groups: readonly AccessLevelMatrixGroup[];
  /** The level of each cell, by column key and then row key. */
  values: Readonly<Record<string, Readonly<Record<string, string>>>>;
  disabled?: boolean;
  onLevelChange: (columnKey: string, rowKey: string, level: string) => void;
}) {
  const fallbackLevel = levels[levels.length - 1];

  function findLevel(value: string | undefined) {
    return levels.find((level) => level.value === value) ?? fallbackLevel;
  }

  function nextLevel(value: string | undefined) {
    const index = levels.findIndex((level) => level.value === value);
    return levels[(index + 1) % levels.length];
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <ul
        className="flex flex-wrap gap-x-6 gap-y-2 text-sm"
        aria-label="What each mark means"
      >
        {levels.map((level) => (
          <li key={level.value} className="flex items-center gap-2">
            <LevelMark level={level} />
            {level.label}
          </li>
        ))}
      </ul>
      <Card className="min-w-0 overflow-hidden shadow-none">
        <CardContent className="overflow-x-auto p-0">
          <Table aria-label={accessibleLabel}>
            <TableHeader className="bg-muted/50">
              <TableRow className="hover:bg-transparent">
                <TableHead
                  scope="col"
                  className="sticky left-0 z-20 h-12 w-72 min-w-72 bg-muted/50 px-5 text-xs font-normal text-muted-foreground"
                >
                  {rowHeading}
                </TableHead>
                {columns.map((column) => (
                  <TableHead
                    key={column.key}
                    scope="col"
                    className="h-12 min-w-24 px-2 text-center text-xs font-normal text-muted-foreground"
                  >
                    {column.label}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {groups.map((group) => (
                <Fragment key={group.key}>
                  <TableRow className="hover:bg-transparent">
                    <TableHead
                      scope="colgroup"
                      colSpan={columns.length + 1}
                      className="sticky left-0 z-20 h-11 bg-background px-5 text-sm font-semibold text-foreground"
                    >
                      {group.label}
                    </TableHead>
                  </TableRow>
                  {group.rows.map((row) => (
                    <TableRow key={row.key} className="hover:bg-muted/25">
                      <TableHead
                        scope="row"
                        className="sticky left-0 z-10 w-72 min-w-72 whitespace-normal bg-card px-5 py-2 text-sm font-normal leading-snug text-foreground"
                      >
                        {row.label}
                      </TableHead>
                      {columns.map((column) => {
                        const level = findLevel(values[column.key]?.[row.key]);
                        const followingLevel = nextLevel(level.value);
                        return (
                          <TableCell key={column.key} className="px-2 py-1">
                            <div className="flex justify-center">
                              {column.readOnly ? (
                                <span
                                  className="p-1.5"
                                  title={level.label}
                                  aria-label={`${column.label}, ${row.label}: ${level.label}`}
                                  role="img"
                                >
                                  <LevelMark level={level} />
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  disabled={disabled}
                                  aria-label={`${column.label}, ${row.label}: ${level.label}. Change to ${followingLevel.label}`}
                                  title={level.label}
                                  onClick={() =>
                                    onLevelChange(
                                      column.key,
                                      row.key,
                                      followingLevel.value
                                    )
                                  }
                                  className="rounded-md p-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  <LevelMark level={level} />
                                </button>
                              )}
                            </div>
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </Fragment>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function LevelMark({ level }: { level: AccessLevel }) {
  const Icon = level.icon;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-6 items-center justify-center rounded-md border",
        LEVEL_TONE_CLASS_NAMES[level.tone]
      )}
    >
      <Icon className="size-4" />
    </span>
  );
}

export type { AccessLevel, AccessLevelMatrixColumn, AccessLevelMatrixGroup };
