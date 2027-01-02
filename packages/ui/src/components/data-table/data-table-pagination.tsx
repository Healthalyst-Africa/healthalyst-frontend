import { ChevronLeftIcon, ChevronRightIcon } from "@okrenahealth/icons";
import { ActionButton } from "@okrenahealth/ui/components/action-button";
import type { DataTablePagination } from "@okrenahealth/ui/types/data-table";

/**
 * Moves between pages of a table, saying how big a page is and where the
 * reader is. Applications hold the page and do their own slicing.
 */
export function DataTablePaginationBar({
  accessibleLabel,
  pagination,
}: {
  /** Names the table these pages belong to, for assistive technology. */
  accessibleLabel: string;
  pagination: DataTablePagination;
}) {
  const { pageSize, page, pageCount, onPageChange } = pagination;
  return (
    <nav
      aria-label={`${accessibleLabel} pages`}
      className="flex flex-wrap items-center justify-between gap-3 pt-4"
    >
      <p className="text-support text-muted-foreground">
        {pageSize} entries per page
      </p>
      <p aria-live="polite" className="text-support text-muted-foreground">
        Page {page} of {pageCount}
      </p>
      <div className="flex items-center gap-2">
        <ActionButton
          type="button"
          variant="outline"
          size="small"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          leadingIcon={<ChevronLeftIcon aria-hidden="true" />}
        >
          Previous
        </ActionButton>
        <ActionButton
          type="button"
          variant="outline"
          size="small"
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
          trailingIcon={<ChevronRightIcon aria-hidden="true" />}
        >
          Next
        </ActionButton>
      </div>
    </nav>
  );
}
