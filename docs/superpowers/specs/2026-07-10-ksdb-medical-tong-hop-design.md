# KSDB Medical Tong Hop So Lieu Design

## Goal

Admin needs a summary screen for `Bao cao Thuoc KSDB - Co so kham, chua benh` so they can review aggregate inventory numbers without exporting raw approved reports first.

The screen has two views:

- Tab 1: view by unit.
- Tab 2: view by circulation registration number.

Both tabs must use the same filters and the same latest-report-per-unit data set to avoid inconsistent totals.

## Routes

### `/bao-cao/ksdb/medical`

This remains the operational report list screen.

- Non-admin users keep the current create, draft, submit, print, and export actions.
- Admin users keep the current review list and approval actions.
- Admin users get a header action linking to `/bao-cao/ksdb/medical/tong-hop`.

### `/bao-cao/ksdb/medical/tong-hop`

This is an admin-only route for aggregate reporting.

- Unauthenticated users are redirected to `/dang-nhap`.
- Non-admin users are redirected to `/bao-cao/ksdb/medical`.
- Header action `Danh sach bao cao` links back to `/bao-cao/ksdb/medical`.

## Filters

The summary route supports query-string filters:

- `namBaoCao`: report year, derived from `denNgay`.
- `kyBaoCao`: `KY_1`, `KY_2`, or `ALL`.
- `trangThaiDuyet`: `APPROVED`, `PENDING`, or `ALL`.

Defaults:

- `namBaoCao`: latest available submitted report year, or current year if no submitted report exists.
- `kyBaoCao`: `ALL`.
- `trangThaiDuyet`: `APPROVED`.

The UI renders these as select inputs in a filter form. Submitting the form reloads the same route with query parameters.

## Data Rules

Only submitted reports are eligible:

```ts
trangThai: 'SUBMITTED'
```

Approval filtering applies after that:

- `APPROVED`: only approved submitted reports.
- `PENDING`: only pending submitted reports.
- `ALL`: all submitted reports regardless of approval status.

Each unit contributes at most one report to the summary. If a unit has multiple matching reports, use the newest report by:

1. `denNgay` descending.
2. `createdAt` descending.

The selected latest reports become the shared base data set for both tabs. Their `ThuocTonKho` rows are included for aggregation.

## Tab 1: View By Unit

Tab 1 groups the displayed table by unit after the latest matching report has been selected for each unit. Each row under a unit is one `ThuocTonKho` medicine row from that unit's selected report.

Each row represents one medicine row and contains:

- `itemId`
- `reportId`
- `donViId`
- `maDonVi`
- `tenDonVi`
- `loaiDonVi`
- `kyBaoCao`
- `tuNgay`
- `denNgay`
- `stt`
- `hoatChat`
- `tenThuoc`
- `soDangKyLuuHanh`
- `dangBaoChe`
- `nongDoHamLuong`
- `donViTinh`
- `tonKhoKyTruoc`
- `nhapTrongKy`
- `tongSo`
- `xuatTrongKy`
- `haoHut`
- `tonKhoCuoiKy`
- `trangThaiDuyet`

The numeric inventory columns come directly from each `ThuocTonKho` row.

Totals sum all displayed medicine rows and include:

- all six inventory quantity columns.
- `unitsSubmitted`
- `totalUnits`
- `medicineItemCount`

## Tab 2: View By Circulation Registration Number

Tab 2 uses the same selected latest reports as Tab 1 and groups their `ThuocTonKho` rows.

Grouping rules:

- Rows with `soDangKyLuuHanh` are grouped by normalized `soDangKyLuuHanh`.
- Rows without `soDangKyLuuHanh` are grouped by `tenThuoc + hoatChat + nongDoHamLuong + donViTinh`.

This keeps blank-registration rows meaningful instead of merging unrelated medicines into one empty group.

Each row contains:

- `groupKey`
- `soDangKyLuuHanh`
- `tenThuoc`
- `hoatChat`
- `nongDoHamLuong`
- `donViTinh`
- `unitCount`
- `medicineItemCount`
- `tonKhoKyTruoc`
- `nhapTrongKy`
- `tongSo`
- `xuatTrongKy`
- `haoHut`
- `tonKhoCuoiKy`

For display fields such as `tenThuoc`, `hoatChat`, `nongDoHamLuong`, and `donViTinh`, use the first non-empty value in the group. `unitCount` is the number of distinct units contributing to the group.

Totals sum the grouped rows and include:

- all six inventory quantity columns.
- `registrationGroupCount`
- `medicineItemCount`

## Summary Action

Create the server action in `src/lib/actions/medical-inventory-summary.ts`.

The action should:

- Verify `ADMIN` access with `auth()`.
- Normalize filters.
- Determine available years from submitted `BaoCaoCoSoKCB.denNgay`.
- Query matching reports with `donVi` and `thuocTonKho`.
- Select the latest report per unit.
- Produce unit rows, registration rows, and totals.
- Return a discriminated result:

```ts
{ success: false, message: string }
```

or:

```ts
{
  success: true,
  selectedYear,
  selectedPeriod,
  selectedApproval,
  availableYears,
  unitRows,
  registrationRows,
  unitTotals,
  registrationTotals
}
```

Use `Number(...)` for Prisma `Decimal` values before rendering. Do not use floating-point arithmetic for persistence; this is a read-only display summary.

## UI Layout

Create the summary component in `src/components/MedicalInventorySummary.tsx`.

Top-level layout:

- Filter form.
- Compact total cards.
- Two-tab control.
- Tab content table.

Tab behavior can be controlled by the query string (`tab=don-vi` or `tab=so-dang-ky`) or by a client component state. Query string is preferred because links can open a specific view and the page remains server-rendered around the active data.

Tab 1 table columns:

- STT
- STT thuoc
- Hoat chat
- Ten thuoc
- So dang ky luu hanh
- Dang bao che
- Nong do ham luong
- Don vi tinh
- Ky
- Thoi gian
- Ton ky truoc
- Nhap trong ky
- Tong so
- Xuat trong ky
- Hao hut
- Ton cuoi ky
- Trang thai

Tab 2 table columns:

- STT
- So dang ky luu hanh / nhom thay the
- Ten thuoc
- Hoat chat
- Nong do ham luong
- Don vi tinh
- So don vi
- So dong thuoc
- Ton ky truoc
- Nhap trong ky
- Tong so
- Xuat trong ky
- Hao hut
- Ton cuoi ky

Both tables should be horizontally scrollable with stable minimum widths.

## Error Handling

- Unauthorized action calls return `{ success: false, message }`.
- Route-level unauthorized access follows existing redirects.
- Database failures return a controlled error message.
- Empty results still render filters, zero totals, and an empty table message.

## Testing

Verification should cover:

- TypeScript and lint/build checks used by the project.
- Admin can open `/bao-cao/ksdb/medical/tong-hop`.
- Non-admin cannot access the route.
- Filters change the selected rows.
- Multiple matching reports from one unit use only the latest report.
- Tab 1 totals equal the sum of displayed unit rows.
- Tab 2 groups rows with a registration number by that number.
- Tab 2 groups blank-registration rows by medicine identity fields.
- Existing `/bao-cao/ksdb/medical` behavior remains unchanged except for the admin summary link.
