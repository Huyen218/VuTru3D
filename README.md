# COSMOS 3D

Trang web du hành vũ trụ cuộn kiểu "lật sách": càng cuộn, camera 3D càng bay xa — từ Trái Đất, qua từng hành tinh, đến tinh vân, thiên hà và hố đen.

<!-- Thêm ảnh chụp màn hình: tạo thư mục docs/, lưu ảnh vào, rồi bỏ dấu chú thích dòng dưới -->
<!-- ![Cosmos 3D](docs/screenshot.png) -->

## Tính năng

- **Cuộn như lật trang:** mỗi hành tinh / thiên thể là một "trang"; camera bay theo khi cuộn, có quán tính mượt (Lenis).
- **Explorer:** 8 hành tinh quay quanh Mặt Trời, Trái Đất có Mặt Trăng; bấm vào hành tinh hoặc nút "bookmark" để nhảy tới trang đó.
- **You in space:** nhập ngày sinh và cân nặng để xem tuổi và cân nặng của bạn trên từng hành tinh; có nút chia sẻ kết quả.
- **Ánh sáng đi bao lâu:** mỗi hành tinh hiển thị thời gian ánh sáng từ Mặt Trời tới đó.
- **Scale:** so sánh kích thước đúng tỉ lệ giữa Trái Đất, Sao Mộc và Mặt Trời.
- **Deep Space 3D:** tinh vân, thiên hà xoắn ốc và hố đen (đĩa bồi tụ viết bằng shader).
- **Âm thanh:** nhạc nền ambient và tiếng "whoosh" khi sang trang, tạo bằng Web Audio API (bật bằng nút SOUND, mặc định tắt).
- **Tự thích ứng chất lượng:** hạ độ phân giải / số hạt trên máy yếu (`src/lib/quality.js`).

## Công nghệ

React 19 · Vite · three.js · @react-three/fiber · @react-three/drei · GSAP (ScrollTrigger) · Lenis

Font chữ cài sẵn trong dự án (không phụ thuộc Google Fonts): Newsreader (tiêu đề) và Be Vietnam Pro (nội dung), đều hỗ trợ tiếng Việt.

## Chạy dự án

```bash
npm install
npm run dev      # chạy thử tại http://localhost:5173
npm run build    # build bản production vào thư mục dist/
npm run preview  # xem thử bản build
```

## Cấu trúc

```
public/textures/        ảnh bề mặt hành tinh (.webp)
src/
  App.jsx               ghép các chương, cuộn mượt, ghi tiến độ cuộn vào store
  store.js              trạng thái cuộn dùng chung giữa HTML và cảnh 3D
  data/                 nội dung: planets.js, scale.js, deep.jsx, chapters.js
  components/
    SpaceScene.jsx      Canvas 3D + camera bay theo tiến độ cuộn
    PagedStage.jsx      khung "lật trang" dùng chung (Explorer, Scale, Deep Space)
    DeepSpace3D.jsx     tinh vân, thiên hà, hố đen
    ScaleCompare3D.jsx  cảnh so sánh kích thước
  sections/             các chương của trang
  lib/                  âm thanh, chất lượng, cuộn mượt, tiện ích
  styles/               story.css (bố cục các trang), design.css (diện mạo: chữ, màu, nút)
```

## Tuỳ chỉnh nhanh

| Muốn đổi | Sửa ở |
| --- | --- |
| Nội dung / số liệu hành tinh | `src/data/planets.js` |
| Độ dài mỗi "trang" khi cuộn | `85vh` trong `.explorer` ở `src/styles/story.css` |
| Âm lượng | các hằng số `*_VOLUME` đầu file `src/lib/audio.js` |
| Mức chất lượng ban đầu | `detectTier()` trong `src/lib/quality.js` |

## Ghi công

- Font Newsreader và Be Vietnam Pro: giấy phép SIL Open Font License.
<!-- TODO: ghi nguồn và giấy phép của ảnh texture hành tinh trong public/textures/ trước khi công khai -->

## Ghi chú

- Texture Mặt Trăng được tạo bằng thuật toán, có thể thay bằng ảnh thật (`public/textures/moon.webp`).
- Số liệu hành tinh (độ dài năm, khoảng cách, trọng lực) là giá trị phổ biến, mang tính tham khảo.
