# Chat Luong Thuoc Nguyen Lieu Admin Xem Design

## Goal

Admin users need a `Xem` action on `/bao-cao/tt25/chat-luong-thuoc-nguyen-lieu` so they can inspect a submitted report before approving, rejecting, or deleting it.

## Scope

Update only the admin action component for `Bao cao Chat luong thuoc, nguyen lieu lam thuoc`.

- Keep the existing report list route.
- Keep existing approve, reject, and delete behavior.
- Reuse the existing report view dialog and server action already used by non-admin users.
- Do not add a new print page, detail route, or export behavior.

## UI Behavior

`AdminReportActionsChatLuongThuocNguyenLieu` shows a `Xem` outline button before approval actions.

When clicked:

- Open `ChatLuongThuocNguyenLieuReportViewDialog`.
- Load report data with `getBaoCaoChatLuongThuocNguyenLieuById(reportId)`.
- Show a spinner while loading.
- Show the existing error toast and close the dialog if the report cannot be loaded.

The button uses the same `Eye` and `Loader2` icon pattern as the user action component and other TT25 admin action components.

## Authorization

No authorization rule changes are needed. `getBaoCaoChatLuongThuocNguyenLieuById` already permits admin access and limits non-admin users to their own unit reports.

## Testing

Run the project lint check after the edit. Manual verification should cover:

- Admin sees `Xem` on each row.
- Clicking `Xem` opens the existing report dialog with report data.
- Existing `Dong y`, `Tu choi`, and `Xoa` actions still render and behave as before.
