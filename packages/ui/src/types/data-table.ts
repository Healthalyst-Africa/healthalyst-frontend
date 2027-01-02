import type { ReactNode } from "react";
import type { ActionMenuItem } from "@okrenahealth/ui/types/action-menu";
import type { StatusPresentation } from "@okrenahealth/ui/types/status-tone";
import type { VisitProgressStep } from "@okrenahealth/ui/types/visit-progress";

export type DataTableCell =
  | { kind: "text"; primary: string; secondary?: string }
  | { kind: "date"; label: string; dateTime: string }
  | ({ kind: "status" } & StatusPresentation)
  | { kind: "progress"; steps: readonly VisitProgressStep[] };

/**
 * How much a row needs attention. `attention` and `critical` tint the row
 * from its leading edge and mark that edge in the status colour. Colour is
 * never the only signal: a cell must also say why, such as a status label.
 */
export type DataTableRowEmphasis = "none" | "attention" | "critical";

export type DataTableColumn<RowData> = {
  key: string;
  label: string;
  size?: "wide" | "regular" | "compact";
  getCell: (row: RowData) => DataTableCell;
};

export type DataTableState<RowData> =
  | { status: "loading"; label: string }
  | {
      status: "error";
      title: string;
      description: string;
      retryLabel: string;
      onRetry: () => void;
    }
  | { status: "ready"; rows: readonly RowData[] };

export type DataTableEmptyState = {
  /**
   * A decorative illustration from `@okrenahealth/ui/illustrations/*`. It is
   * hidden from assistive technology, so the title must carry the meaning.
   */
  illustration?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
};

/** Pages of a table the application has already divided up. */
export type DataTablePagination = {
  /** How many rows a full page holds; shown as "N entries per page". */
  pageSize: number;
  /** The page on show, counted from 1. */
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
};

export type DataTableProperties<RowData> = {
  /** Names the table for assistive technology; it is not displayed. */
  accessibleLabel: string;
  columns: readonly DataTableColumn<RowData>[];
  state: DataTableState<RowData>;
  getRowIdentifier: (row: RowData) => string;
  emptyState: DataTableEmptyState;
  /** Shown under the rows. Leave it out for a table that shows everything. */
  pagination?: DataTablePagination;
  /**
   * Makes each row open something, such as a details panel. The whole row is
   * clickable, and a labelled button at the end of the row serves keyboards
   * and assistive technology.
   */
  /**
   * Rows shown before the table scrolls inside its own box, with its column
   * headings kept in view. Defaults to 5.
   */
  maximumVisibleRows?: number;
  /** Highlights rows that need attention first, such as long waits. */
  getRowEmphasis?: (row: RowData) => DataTableRowEmphasis;
  /**
   * Several actions for a row, such as moving or cancelling a booking, behind
   * a menu at the end of the row. Return none for rows with nothing to do.
   * With `rowAction` too, the menu sits beside the button that opens the row.
   */
  getRowActions?: (row: RowData) => readonly ActionMenuItem[];
  /** Names a row's menu for assistive technology, such as its patient. */
  getRowActionsLabel?: (row: RowData) => string;
  rowAction?: {
    /** The button's accessible name, such as "Review Example Clinic". */
    label: (row: RowData) => string;
    /**
     * A short word shown on the button on wide screens, such as "Check in",
     * for actions people come to the list to take. Without it the button is
     * an arrow that opens the row.
     */
    visibleLabel?: string;
    onSelect: (row: RowData) => void;
  };
};
