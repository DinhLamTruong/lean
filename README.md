# Saigon Drive

Ứng dụng React để ôn tập câu hỏi mô phỏng tình huống giao thông.

## Chạy ứng dụng

```bash
npm install
npm run dev
```

Kiểm tra production:

```bash
npm run build
npm run lint
```

## Deploy lên GitHub Pages

Repository `DinhLamTruong/lean` dùng đường dẫn `/lean/` cho bản production. Workflow `.github/workflows/deploy.yml` tự chạy khi push lên `main` và deploy thư mục `dist`.

Trong GitHub, mở **Settings → Pages → Build and deployment** và chọn **Source: GitHub Actions**. Sau đó push thay đổi lên `main` hoặc chạy workflow **Deploy to GitHub Pages** thủ công trong tab Actions. Website sẽ có tại `https://dinhlamtruong.github.io/lean/`.

## Dữ liệu và cách học

Dữ liệu trong `src/data/questions.json` được trích từ tài liệu PDF được cung cấp. PDF ghi có **90 câu hỏi** và bảng đáp án; vì vậy ứng dụng chia thành bốn bộ cân bằng:

- Bộ 1: câu 1–23
- Bộ 2: câu 24–46
- Bộ 3: câu 47–68
- Bộ 4: câu 69–90

Chế độ ngẫu nhiên xáo trộn 90 câu thành bốn bộ 23/23/22/22 câu không trùng nhau trong cùng một lượt. Có thể tạo lượt mới để xáo trộn lại.

Mỗi câu gồm bốn ý, mỗi ý chọn A hoặc B. Sau khi nộp bài, ứng dụng tô nổi bật lựa chọn sai, hiển thị đáp án đúng và bảng đối chiếu toàn bộ bộ đề. Mỗi ý đúng được tính 0,25 điểm theo hướng dẫn trong PDF.
