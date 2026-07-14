# Thuoc Trong Nuoc Summary Excel Export Design

## Goal

Admin can export Excel from `/bao-cao/tt25/thuoc-trong-nuoc/tong-hop` using the same filters and rows shown on the summary table. The export must follow the existing `/bao-cao/tt25/gia-tri-thuoc/tong-hop` export pattern so admins get consistent behavior across TT25 summary screens.

## Scope

In scope:

- Enable the existing disabled `Xuat Excel` header button.
- Export the active summary filters: `namBaoCao`, `kyBaoCao`, and `trangThaiDuyet`.
- Export the same latest-report-per-unit data returned by `getThuocTrongNuocSummary`.
- Include grouped unit rows and a total row.
- Keep access restricted to admin through the existing summary server action auth check.

Out of scope:

- Changing summary filtering rules.
- Adding a shared Excel abstraction across report types.
- Exporting raw draft reports or non-submitted reports.

## User Flow

1. Admin opens `/bao-cao/tt25/thuoc-trong-nuoc/tong-hop`.
2. Admin optionally changes filters and submits the filter form.
3. Admin clicks `Xuat Excel`.
4. The client button reads the current URL search params and calls a server action.
5. The server action builds an `.xlsx` workbook from the same summary data.
6. The browser downloads the returned base64 file and shows a success or error message.

## Server Action

Add `exportThuocTrongNuocSummaryToExcel` to `src/lib/actions/thuoc-trong-nuoc-summary.ts`.

The action accepts:

- `namBaoCao?: string | number`
- `kyBaoCao?: string`
- `trangThaiDuyet?: string`

The action calls `getThuocTrongNuocSummary(params)` instead of duplicating query logic. This preserves:

- Admin-only authorization.
- Submitted-report filtering.
- Approval and period filtering.
- Latest matching report per unit.
- Total percentage recalculation from summed totals.

If the summary action fails, return its failure message. If there are no rows, return `Khong co du lieu tong hop de xuat Excel.`

## Workbook

Use `ExcelJS`, matching the style already used in `gia-tri-thuoc-summary.ts`.

Workbook details:

- Creator: `NghiepVuDuoc`
- Worksheet name: `Tong hop thuoc trong nuoc`
- Title row: `TONG HOP TINH HINH SU DUNG THUOC TRONG NUOC`
- Filter row: `Nam <year> - <period label> - <approval label>`
- Frozen view with `ySplit: 3`

Columns:

- `STT`
- `Loai don vi`
- `Don vi`
- `Ma don vi`
- `Ky`
- `Thoi gian`
- `SL trung thau`
- `SL trong nuoc`
- `Ty le SL`
- `Tong gia tri`
- `Gia tri trong nuoc`
- `Ty le gia tri`
- `Trang thai`

Rows are grouped by `loaiDonVi`, matching the on-screen table grouping. The total row merges columns 1 through 6 and fills the raw count, money, and percentage total columns.

Number formats:

- Count columns use `#,##0`.
- Money columns use `#,##0.00`.
- Percentage columns use `0.00`.

## Client UI

Create `src/components/ThuocTrongNuocSummaryExportButton.tsx`.

The component:

- Uses `useSearchParams()` to read active filters.
- Calls `exportThuocTrongNuocSummaryToExcel`.
- Shows a loading spinner and disables the button while exporting.
- Downloads the base64 Excel payload using the same browser blob pattern as `GiaTriThuocSummaryExportButton`.
- Shows the returned success or failure message with `alert`.

Update `src/app/bao-cao/tt25/thuoc-trong-nuoc/tong-hop/page.tsx` to replace the disabled button with this component.

Update `src/components/ThuocTrongNuocSummary.tsx` to remove the note that export will be implemented later.

## Error Handling

- Unauthenticated and non-admin users still cannot use the summary action because export delegates to `getThuocTrongNuocSummary`.
- Empty filtered data returns a clear failure message and does not download a file.
- Unexpected export errors are logged server-side and return `Loi khi xuat Excel tong hop thuoc trong nuoc.`
- Client-side unexpected errors show `Co loi xay ra khi xuat Excel.`

## Testing

Verification should cover:

- TypeScript typecheck.
- The summary route renders the enabled `Xuat Excel` button for admin.
- Export uses the current URL filters.
- Empty filtered data returns an error message instead of an empty workbook.
- The workbook includes grouped rows and a total row.
- Existing `gia-tri-thuoc` export remains unchanged.
