# Tong Hop Thuoc Trong Nuoc Route Design

## Goal

Admin needs a separate summary screen for `Bao cao Tinh hinh su dung thuoc trong nuoc` so the report list page stays focused on review actions while aggregate data for all units has its own workspace. The summary screen should follow the same route and UI pattern as `/bao-cao/tt25/gia-tri-thuoc/tong-hop`.

## Routes

### `/bao-cao/tt25/thuoc-trong-nuoc`

This remains the operational report list screen.

- Non-admin users keep the current flow: create report, see their own reports, edit/delete/submit drafts.
- Admin users keep the current report review list: approve, reject, delete submitted reports.
- Admin users get a prominent header action linking to `/bao-cao/tt25/thuoc-trong-nuoc/tong-hop`.

### `/bao-cao/tt25/thuoc-trong-nuoc/tong-hop`

This is an admin-only screen for aggregated reporting.

- Unauthenticated users redirect to `/dang-nhap`.
- Non-admin authenticated users redirect to `/bao-cao/tt25/thuoc-trong-nuoc`.
- Header title: `Tong hop tinh hinh su dung thuoc trong nuoc`.
- Header actions:
  - `Danh sach bao cao` links back to `/bao-cao/tt25/thuoc-trong-nuoc`.
  - `Xuat Excel` is reserved for the future export feature and should be disabled in this implementation.

## Filters

The summary route supports query-string filters:

- `namBaoCao`: report year, derived from `denNgay`.
- `kyBaoCao`: `KY_1`, `KY_2`, or `ALL`.
- `trangThaiDuyet`: `APPROVED`, `PENDING`, or `ALL`.

Defaults:

- `namBaoCao`: the latest available submitted report year, or the current year if no submitted report exists.
- `kyBaoCao`: `ALL`.
- `trangThaiDuyet`: `APPROVED`.

The UI renders these as select inputs inside a filter form. Submitting the form reloads the same route with query parameters.

## Data Rules

Only submitted reports are eligible for summary data:

```ts
trangThai: 'SUBMITTED'
```

Approval status filtering applies after that:

- `APPROVED`: only approved submitted reports.
- `PENDING`: only pending submitted reports.
- `ALL`: all submitted reports regardless of approval status.

Each unit contributes at most one report in the summary. If a unit has multiple matching reports, use the latest report by:

1. `denNgay` descending
2. `createdAt` descending

This prevents double-counting while still reflecting the newest data for each unit in the selected filter.

## Summary Data Shape

Create a server action similar to `getGiaTriThuocSummary`, for example `getThuocTrongNuocSummary`.

Returned result:

- `success`
- `selectedYear`
- `selectedPeriod`
- `selectedApproval`
- `availableYears`
- `rows`
- `totals`

Each row contains:

- `reportId`
- `donViId`
- `maDonVi`
- `tenDonVi`
- `kyBaoCao`
- `tuNgay`
- `denNgay`
- `soLuongThuocTrungThau`
- `soLuongThuocTrongNuocTrungThau`
- `tyLeMathangThuocTrongNuoc`
- `tongSoTienThuoc`
- `tongSoTienThuocTrongNuoc`
- `tyLeGiaTriThuocTrongNuoc`
- `trangThaiDuyet`

Totals sum raw count and value columns from the selected rows and include:

- `soLuongThuocTrungThau`
- `soLuongThuocTrongNuocTrungThau`
- `tyLeMathangThuocTrongNuoc`
- `tongSoTienThuoc`
- `tongSoTienThuocTrongNuoc`
- `tyLeGiaTriThuocTrongNuoc`
- `unitsSubmitted`
- `totalUnits`

The total percentages are recalculated from summed totals, not averaged from row percentages:

```ts
tyLeMathangThuocTrongNuoc = soLuongThuocTrungThau > 0
  ? soLuongThuocTrongNuocTrungThau / soLuongThuocTrungThau * 100
  : 0

tyLeGiaTriThuocTrongNuoc = tongSoTienThuoc > 0
  ? tongSoTienThuocTrongNuoc / tongSoTienThuoc * 100
  : 0
```

Use `Number(...)` when converting Prisma `BigInt` fields for UI rendering.

## UI Layout

The summary page uses the same card/table style as `GiaTriThuocSummary`.

Top section:

- Title and description.
- Back link to the list route.
- Disabled `Xuat Excel` button.

Filter section:

- Year select.
- Period select.
- Approval status select.
- Submit button `Loc tong hop`.

Cards:

- `Tong so mat hang trung thau`
- `Mat hang thuoc trong nuoc`
- `Ty le mat hang trong nuoc`
- `Tong gia tri thuoc`
- `Gia tri thuoc trong nuoc`
- `Ty le gia tri trong nuoc`
- `Don vi da gui`

Table:

- Unit column with name and code.
- Period column.
- Date range column.
- Quantity columns.
- Value columns.
- Percentage columns.
- Approval status badge.
- Footer row `Tong cong`.

The table should be horizontally scrollable with a stable minimum width because it has multiple numeric columns.

## Excel Export Readiness

The first implementation does not generate Excel. It must keep export-ready boundaries:

- The server summary action owns filtering, latest-report-per-unit selection, rows, and totals.
- The summary page and future Excel export both consume the same action or shared helper.
- Future export should use the active query filters and produce at least:
  - Sheet `Tong hop`: rows plus total row.
  - Sheet `Bo loc`: year, period, approval status, export timestamp.

## Error Handling

- Unauthorized access redirects according to the route rules.
- Summary action returns `{ success: false, message }` for database or authorization failures.
- Empty result renders the filters, zero-value cards, and an empty table message.

## Testing

Verification should cover:

- TypeScript typecheck.
- Admin can open `/bao-cao/tt25/thuoc-trong-nuoc/tong-hop`.
- Non-admin cannot access the summary route.
- Filters update query parameters and change summary rows.
- Multiple reports from one unit count only the latest matching report.
- Totals equal the sum of displayed raw count and value rows.
- Total percentages are recalculated from summed totals.
- Existing `/bao-cao/tt25/thuoc-trong-nuoc` list behavior remains unchanged.
