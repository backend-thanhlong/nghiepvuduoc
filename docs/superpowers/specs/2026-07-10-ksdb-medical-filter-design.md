# KSDB Medical Report Filter Design

## Goal

Add filters to `/bao-cao/ksdb/medical` so admins and users can narrow the report list without leaving the page.

The current page behavior remains the baseline:

- Admin sees submitted reports from all units.
- User sees reports from their own unit.

Filters apply after that baseline authorization scope.

## Route

### `/bao-cao/ksdb/medical`

Keep this as the list and workflow page. Do not create a new route for filtering.

The page reads filter values from query parameters and passes them into the Prisma `where` clause.

## Filter Fields

The filter UI appears in a card above the reports list.

Fields:

- `q`: keyword search.
- `kyBaoCao`: report period.
- `trangThaiDuyet`: approval status.
- `tuNgay`: start date.
- `denNgay`: end date.

Labels:

- Keyword: `Từ khóa`
- Period: `Kỳ báo cáo`
- Approval status: `Trạng thái duyệt`
- Start date: `Từ ngày`
- End date: `Đến ngày`

Actions:

- `Lọc`
- `Xóa lọc`

## Filter Options

### Period

Options:

- `ALL`: `Tất cả`
- `KY_1`: `Kỳ 1`
- `KY_2`: `Kỳ 2`

Only `KY_1` and `KY_2` are written into the Prisma filter. `ALL` means no period filter.

### Approval Status

Options:

- `ALL`: `Tất cả`
- `PENDING`: `Chờ duyệt`
- `APPROVED`: `Đã duyệt`
- `REJECTED`: `Đã từ chối`

Only `PENDING`, `APPROVED`, and `REJECTED` are written into the Prisma filter. `ALL` means no approval status filter.

## Data Rules

Base scope:

- Admin: `trangThai = 'SUBMITTED'`
- User: `donViId = session.user.donViId`

Then apply selected filters:

- Keyword searches:
  - `donVi.tenDonVi`
  - `tenCoSo`
  - `soVanBan`
- Period searches `kyBaoCao`.
- Approval status searches `trangThaiDuyet`.
- Date range searches report-period overlap:
  - if `tuNgay` is provided, require `denNgay >= tuNgay`.
  - if `denNgay` is provided, require `tuNgay <= denNgay`.

This overlap rule returns reports whose reporting period intersects the selected date window.

Invalid filter values are ignored and fall back to `ALL` behavior. Invalid dates are ignored.

## UI Behavior

The filter form uses `GET` so filters are encoded in the URL.

If any filter is active:

- Show short helper text: `Đang áp dụng bộ lọc`.
- The reports list count reflects filtered results.
- Empty state text becomes `Không có báo cáo phù hợp với bộ lọc`.

If no filter is active:

- Keep existing list count and empty state intent.

`Xóa lọc` links to `/bao-cao/ksdb/medical`.

## Implementation Boundaries

Keep the first implementation in the existing page unless the file becomes hard to maintain.

Recommended helper functions can live near the page:

- normalize query params.
- detect active filters.
- build Prisma `where`.

If page complexity grows too much, move the filter form into `src/components/MedicalReportFilters.tsx`.

## Error Handling

- Unauthenticated users still redirect to `/dang-nhap`.
- Invalid query values are ignored.
- Database failures continue to use the page-level error block.

## Testing

Verification should cover:

- `npm run typecheck`.
- `npm run build`.
- Admin default view still shows submitted reports.
- User default view still shows only their unit reports.
- Keyword filters by unit name, facility name, and document number.
- Period filter narrows by `kyBaoCao`.
- Approval status filter narrows by `trangThaiDuyet`.
- Date range returns reports whose reporting period overlaps the selected window.
- `Xóa lọc` returns to the unfiltered page.
