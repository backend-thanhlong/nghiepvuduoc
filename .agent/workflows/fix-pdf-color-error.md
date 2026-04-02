# Fix: PDF Generation Error - Unsupported Color Function "lab"

## Vấn đề

Khi tạo PDF sử dụng `html2canvas` và `jsPDF`, gặp lỗi:
```
Attempting to parse an unsupported color function "lab"
```

## Nguyên nhân

1. **Tailwind CSS v4** sử dụng màu sắc `oklch()` (OKLab color space) trong `globals.css`
2. **html2canvas** chỉ hỗ trợ các định dạng màu cơ bản:
   - HEX: `#ffffff`
   - RGB: `rgb(255, 255, 255)`
   - RGBA: `rgba(255, 255, 255, 0.5)`
   - HSL: `hsl(0, 0%, 100%)`
3. **KHÔNG hỗ trợ**:
   - `oklch()` - OKLab color space
   - `lab()` - LAB color space
   - `lch()` - LCH color space

## Các màu problematic trong globals.css

```css
:root {
  --background: oklch(1 0 0);           /* White */
  --foreground: oklch(0.145 0 0);       /* Black */ 
  --destructive: oklch(0.577 0.245 27.325); /* Red */
  --border: oklch(0.922 0 0);           /* Gray */
  /* ... and more */
}
```

## Giải pháp

### Option 1: Override CSS Variables (Được áp dụng) ✅

Inject RGB color overrides vào cloned document trước khi html2canvas render:

```typescript
onclone: (clonedDoc) => {
    const style = clonedDoc.createElement('style');
    style.textContent = `
        * {
            --background: #ffffff !important;
            --foreground: #000000 !important;
            --card: #ffffff !important;
            --destructive: #ef4444 !important;
            --border: #e4e4e7 !important;
            /* ... more RGB overrides */
        }
    `;
    clonedDoc.head.appendChild(style);
}
```

**Ưu điểm**:
- Không cần thay đổi CSS gốc
- UI vẫn sử dụng oklch (màu đẹp hơn)
- Chỉ convert khi tạo PDF

**Nhược điểm**:
- Cần maintain 2 bộ màu (oklch cho UI, RGB cho PDF)
- Có thể khác biệt nhẹ về màu sắc

### Option 2: Convert globals.css sang RGB

Thay đổi toàn bộ `globals.css` từ `oklch()` sang RGB/Hex:

```css
:root {
  --background: #ffffff;
  --foreground: #000000;
  --destructive: #ef4444;
  /* ... */
}
```

**Ưu điểm**:
- Đơn giản, nhất quán
- Không cần xử lý đặc biệt khi tạo PDF

**Nhược điểm**:
- Mất đi lợi ích của oklch (perceptually uniform color space)
- Phải convert tất cả màu

### Option 3: Sử dụng thư viện khác

Thay `html2canvas` bằng:
- `dom-to-image` (hỗ trợ modern CSS tốt hơn)
- `puppeteer` (headless browser, hỗ trợ đầy đủ CSS)

**Nhược điểm**:
- Phức tạp hơn
- Bundle size lớn hơn (đặc biệt puppeteer)

## Mapping màu OKLch → RGB

| CSS Variable | OKLch | RGB Equivalent |
|-------------|-------|----------------|
| --background | oklch(1 0 0) | #ffffff |
| --foreground | oklch(0.145 0 0) | #000000 |
| --primary | oklch(0.205 0 0) | #18181b |
| --secondary | oklch(0.97 0 0) | #f4f4f5 |
| --muted | oklch(0.97 0 0) | #f4f4f5 |
| --muted-foreground | oklch(0.556 0 0) | #71717a |
| --destructive | oklch(0.577 0.245 27.325) | #ef4444 |
| --border | oklch(0.922 0 0) | #e4e4e7 |
| --input | oklch(0.922 0 0) | #e4e4e7 |
| --ring | oklch(0.708 0 0) | #71717a |

## Code thay đổi

**File**: `src/components/report-steps/Step3Preview.tsx`

```typescript
const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    logging: false,
    allowTaint: true,
    backgroundColor: '#ffffff',
    onclone: (clonedDoc) => {
        const style = clonedDoc.createElement('style');
        style.textContent = `
            * {
                --background: #ffffff !important;
                --foreground: #000000 !important;
                // ... more overrides
            }
        `;
        clonedDoc.head.appendChild(style);
    },
});
```

## Testing

Để test fix này:
1. Vào page tạo báo cáo KCB
2. Điền đầy đủ 3 bước
3. Ở Step 3, nhập tên người ký
4. Click "Hoàn thành" hoặc "Tải PDF"
5. Kiểm tra console - không còn error "lab"
6. PDF được tạo thành công với màu sắc đúng

## Lưu ý

- Màu RGB được chọn để tương đồng nhất với oklch gốc
- Sử dụng `!important` để override mọi CSS selector
- Chỉ áp dụng trong PDF, không ảnh hưởng UI gốc
- Nếu thêm màu mới trong globals.css, phải thêm override tương ứng

## References

- [html2canvas Limitations](https://html2canvas.hertzen.com/configuration)
- [OKLab Color Space](https://oklch.com/)
- [CSS Color Module Level 4](https://www.w3.org/TR/css-color-4/)
