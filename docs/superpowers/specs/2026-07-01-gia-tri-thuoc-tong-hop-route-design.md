# Tong Hop Gia Tri Thuoc Route Design

## Goal

Admin needs a separate summary screen for `Bao cao Gia tri thuoc da su dung` so large multi-unit reporting data does not make `/bao-cao/tt25/gia-tri-thuoc` too long. The summary screen must be designed so a later Excel export can reuse the same filtered rows and totals.

## Routes

### `/bao-cao/tt25/gia-tri-thuoc`

This remains the operational report list screen.

- Non-admin users keep the current flow: create report, see their own reports, edit/delete/submit drafts.
- Admin users keep the current report review list: approve, reject, delete submitted reports.
- Admin users get a prominent header action linking to `/bao-cao/tt25/gia-tri-thuoc/tong-hop`.

### `/bao-cao/tt25/gia-tri-thuoc/tong-hop`

This is an admin-only screen for aggregated reporting.

- Non-admin users and unauthenticated users are redirected away.
- Header title: `Tong hop gia tri thuoc da su dung`.
- Header actions:
  - `Danh sach bao cao` links back to `/bao-cao/tt25/gia-tri-thuoc`.
  - `Xuat Excel` is reserved for the future export feature. It can be omitted in the first implementation or shown disabled if the UI pattern supports that clearly.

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

Create a server action similar to `getNhanLucDLSSummary`, for example `getGiaTriThuocSummary`.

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
- `tongGiaTriSuDung`
- `thuocBietDuocGoc`
- `thuocGeneric`
- `thuocDuocLieu`
- `khangSinh`
- `vacXin`
- `sinhPham`
- `thuocPhongXa`
- `giaTriBHYT`
- `giaTriVienTro`
- `trangThaiDuyet`

Totals sum all numeric value columns from the selected rows and include:

- `unitsSubmitted`
- `totalUnits`

Use `Number(...)` when converting Prisma `BigInt` fields for UI rendering. The summary uses existing money fields already stored on `BaoCaoGiaTriThuoc`; it does not recalculate `tongGiaTriSuDung` from component columns.

## UI Layout

The summary page uses the same card/table style as `NhanLucDLSSummary`.

Top section:

- Title and description.
- Back link to the list route.

Filter section:

- Year select.
- Period select.
- Approval status select.
- Submit button `Loc tong hop`.

Cards:

- `Tong gia tri su dung`
- `Biet duoc goc`
- `Generic`
- `Duoc lieu`
- `Khang sinh`
- `BHYT`
- `Vien tro`
- `Don vi da gui`

Table:

- Unit column with name and code.
- Period column.
- Date range column.
- Money columns for all summary fields.
- Approval status badge.
- Footer row `Tong cong`.

The table should be horizontally scrollable with a stable minimum width because there are many money columns.

## Excel Export Readiness

The first implementation does not need to generate Excel. It must keep export-ready boundaries:

- The server summary action owns filtering, latest-report-per-unit selection, rows, and totals.
- The summary page and future Excel export both consume the same action or a shared helper.
- Future export should use the active query filters and produce at least:
  - Sheet `Tong hop`: rows plus total row.
  - Sheet `Bo loc`: year, period, approval status, export timestamp.

## Error Handling

- Unauthorized access returns a controlled message or redirects to login/home according to the existing app pattern.
- Summary action returns `{ success: false, message }` for database or authorization failures.
- Empty result renders the filters, cards with zero values, and an empty table message.

## Testing

Verification should cover:

- TypeScript typecheck.
- Admin can open `/bao-cao/tt25/gia-tri-thuoc/tong-hop`.
- Non-admin cannot access the summary route.
- Filters update query parameters and change summary rows.
- Multiple reports from one unit count only the latest matching report.
- Totals equal the sum of displayed rows.
- Existing `/bao-cao/tt25/gia-tri-thuoc` list behavior remains unchanged.
