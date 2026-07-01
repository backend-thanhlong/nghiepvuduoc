# TT25 Submit Without File Design

## Goal

Users submitting TT25 reports should only click `Nop bao cao` and confirm the action. They should not be asked to attach a signed PDF or any report file.

## Scope

Apply this change to TT25 user report actions that still open the file upload modal:

- `UserReportActionsNhanLucDLS`
- `UserReportActionsGiaTriThuoc`
- `UserReportActionsThuocTrongNuoc`

`UserReportActionsHeThongCungUng` already uses the desired confirmation-only flow and should stay as-is.

This does not apply to KSDB or other non-TT25 report flows.

## Current State

The server actions already allow submitting without file attachments:

- `submitBaoCaoNhanLucDLS(reportId, formData?)`
- `submitBaoCaoGiaTriThuoc(reportId, formData?)`
- `submitBaoCaoThuocTrongNuoc(reportId, formData?)`

When no `FormData` or no file is provided, each action updates the report to:

- `trangThai: 'SUBMITTED'`
- `trangThaiDuyet: 'PENDING'`

The problem is the UI still opens `FileUploadModal` for three TT25 report types.

## Desired Flow

For draft reports in the three affected TT25 report types:

1. User clicks `Nop bao cao`.
2. A confirmation dialog opens.
3. User clicks confirm.
4. The component calls the existing submit action with only `reportId`, not `FormData`.
5. On success, show success toast and refresh the page.
6. On failure, show error toast.

The confirmation text should match the existing `He thong cung ung` wording:

`Ban co chac chan muon nop bao cao nay? Sau khi nop, ban khong the chinh sua cho den khi duoc quan tri vien duyet hoac tu choi.`

## UI Changes

Remove file-upload modal usage from:

- `src/components/UserReportActionsNhanLucDLS.tsx`
- `src/components/UserReportActionsGiaTriThuoc.tsx`
- `src/components/UserReportActionsThuocTrongNuoc.tsx`

Replace it with an `AlertDialog` confirmation flow:

- State: `showSubmitDialog`
- Submit button opens the dialog.
- Dialog confirm button calls a no-file submit handler.
- Confirm button text:
  - Idle: `Nop bao cao`
  - Pending: `Dang nop...` or existing pending text pattern

Keep existing edit, delete, view, print behavior unchanged.

## Data Compatibility

Do not remove attachment fields from Prisma models or report lists:

- `tepDinhKem`
- `tenTepDinhKem`

Old submitted reports that already have attachments should continue to display their `PDF` indicator. New submissions simply leave attachment fields empty.

Do not remove `FileUploadModal` itself because it may still be used by other report flows or future optional upload flows.

## Error Handling

Use existing `toast.success` and `toast.error` behavior in the affected components.

If a submit action fails, keep the dialog open or allow the user to retry according to the existing local component pattern. The page should refresh only after successful submission.

## Testing

Verification should cover:

- TypeScript typecheck.
- Build.
- The three affected TT25 user action components no longer import or render `FileUploadModal`.
- Clicking `Nop bao cao` opens a confirmation dialog, not a file picker/modal.
- Confirming submits the draft report without passing `FormData`.
- Existing admin list, approval, rejection, and old attachment display behavior remain unchanged.
