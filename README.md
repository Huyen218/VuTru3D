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
- **Hai ngôn ngữ:** nút VI / EN ở thanh menu, nhớ lựa chọn của người xem; mặc định theo ngôn ngữ trình duyệt.
- **Sống được không?:** nhiệt độ, độ dài ngày, mặt trăng, khí quyển và kết luận ngắn cho từng hành tinh.
- **Bầu trời tháng này:** pha Mặt Trăng hôm nay (vẽ bằng SVG), trăng tròn/non kế tiếp và lịch 9 trận mưa sao băng lặp lại hằng năm, kèm độ sáng của trăng vào đêm cực đại (trăng sáng thì khó thấy sao băng). Tính theo ngày hiện tại của người xem, pha trăng là ước tính (lệch tối đa khoảng nửa ngày).
- **Quiz & lý do quay lại:** kho 24 câu hỏi (mỗi lượt rút ngẫu nhiên 6 câu), câu hỏi mỗi ngày, chuỗi ngày liên tiếp và huy hiệu; tiến độ lưu trong trình duyệt (localStorage), không gửi đi đâu.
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
  i18n/                 chữ giao diện: vi.js, en.js (thêm/sửa nội dung ở đây), LangProvider.jsx
  data/                 số liệu hành tinh, cấu trúc các trang, danh sách chương
  components/
    SpaceScene.jsx      Canvas 3D + camera bay theo tiến độ cuộn
    PagedStage.jsx      khung "lật trang" dùng chung (Explorer, Scale, Deep Space)
    DeepSpace3D.jsx     tinh vân, thiên hà, hố đen
    ScaleCompare3D.jsx  cảnh so sánh kích thước
  sections/             các chương của trang
  lib/                  âm thanh, chất lượng, cuộn mượt, pha trăng và lịch thiên văn (sky.js), tiến độ người xem (progress.js)
  styles/               story.css (bố cục các trang), design.css (diện mạo: chữ, màu, nút)
```

## Tuỳ chỉnh nhanh

| Muốn đổi | Sửa ở |
| --- | --- |
| Chữ hiển thị (tiếng Việt / Anh), câu hỏi quiz | `src/i18n/vi.js`, `src/i18n/en.js` |
| Số liệu 3D và vật lý của hành tinh | `src/data/planets.js` |
| Độ dài mỗi "trang" khi cuộn | `85vh` trong `.explorer` ở `src/styles/story.css` |
| Âm lượng | các hằng số `*_VOLUME` đầu file `src/lib/audio.js` |
| Mức chất lượng ban đầu | `detectTier()` trong `src/lib/quality.js` |

## Ghi công

- Font Newsreader và Be Vietnam Pro: giấy phép SIL Open Font License.
- Ảnh bề mặt các hành tinh (`public/textures/`) được tạo bằng AI (GPT), mang tính minh họa, không phải ảnh chụp thật.
- Texture Mặt Trăng được tạo bằng thuật toán trong quá trình phát triển dự án.
<!-- Nếu có ảnh nào được làm dựa trên nguồn thật (ví dụ ảnh của NASA), hãy bổ sung ghi công tại đây. -->

## Ghi chú

- Có thể thay texture Mặt Trăng bằng ảnh thật bằng cách ghi đè `public/textures/moon.webp`.
- Số liệu hành tinh (độ dài năm, khoảng cách, trọng lực, nhiệt độ, mặt trăng) là giá trị phổ biến, tham khảo NASA Planetary Fact Sheet (https://nssdc.gsfc.nasa.gov/planetary/factsheet/); số mặt trăng thay đổi khi có phát hiện mới. Nên đối chiếu lại với nguồn trước khi dùng làm tài liệu học.
