# CT240: Nguyên lý xây dựng phần mềm
# Dự án PlantCare - Hệ thống quản lý & nhận diện chẩn đoán bệnh cây

> **PlantCare** là hệ thống hỗ trợ nhận diện ảnh chẩn đoán bệnh và lên kế hoạch chăm sóc cây trồng. Hệ thống giúp người dùng quản lý cây trồng, sắp xếp thời gian chăm sóc, hỗ trợ chẩn đoán bệnh qua hình ảnh và cảnh báo sớm các tác nhân gây hại nhằm kịp thời ứng phó, bảo vệ và nâng cao sức khỏe cho cây trồng.

---

## Thông tin chung

| STT | Tên                | Chức vụ                              | Liên hệ                         |
| --- |--------------------|--------------------------------------|---------------------------------|
| 1   | Trần Thị Thúy Hiền | Scrum Master (SM) & Development Team | thuyhien2005lv@gmail.com        |
| 2   | Võ Minh Hiếu       | Development Team (Git Lead)          | hieub2303811@student.ctu.edu.vn |
| 3   | Trần Minh Thư      | Development Team                     | tranminhthu05st@gmail.com       |
| 4   | Trần Tường Vy      | Development Team                     | trantuongvy131@gmail.com        |
| 5   | Tiêu Bình Vỹ       | Development Team                     | tieubinhvy@gmail.com            |


---

## Tính năng chính

- **Nhận diện & chẩn đoán bệnh qua ảnh:** Phân tích triệu chứng bất thường trên lá, thân cây qua hình ảnh tải lên để đưa ra dự đoán và nguyên nhân gây bệnh.
- **Kế hoạch & phác đồ điều trị:** Gợi ý các biện pháp khắc phục, hướng dẫn xử lý thuốc bảo vệ thực vật hoặc phương pháp sinh học phù hợp.
- **Quản lý danh sách cây trồng:** Theo dõi nhật ký phát triển, hồ sơ bệnh án và tình trạng từng loại cây theo khu vực/vườn.
- **Lập lịch chăm sóc tự động:** Đặt nhắc nhở định kỳ về tưới nước, bón phân, cắt tỉa và kiểm tra sức khỏe cây.
- **Thẩm định tình trạng sức khỏe của cây:** Cho phép tải ảnh nhiều góc độ (đảm bảo lá cây rõ nét) để kiểm tra tiến độ khỏe mạnh của cây.
---

## Công nghệ dùng

### Frontend
- **Ngôn ngữ & Nền tảng:** [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/)
- **Build Tool:** [Vite](https://vite.dev/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **Routing:** [React Router v7](https://reactrouter.com/)

### Backend
- **Ngôn ngữ & Nền tảng:** [Java 17](https://www.oracle.com/java/), [Spring Boot](https://spring.io/projects/spring-boot)
- **Tầng dữ liệu & Web:** Spring Boot Starter Data JPA, Spring Web MVC
- **Công cụ hỗ trợ:** Lombok
- **Quản lý gói & build:** Maven / Maven Wrapper (`mvnw`)

---

## Kiến trúc dự án

Dự án áp dụng mô hình phân tách độc lập giữa **Frontend** và **Backend**:

```text
plantcare/
├── client/              # Mã nguồn ứng dụng Frontend (React + Vite + TypeScript)
│   ├── src/
│   │   ├── assets/      # Tài nguyên tĩnh (ảnh, icons)
│   │   ├── lang/        # Cấu hình đa ngôn ngữ (i18n)
│   │   ├── pages/       # Các màn hình chức năng (Home, Dashboard, Diagnosis,...)
│   │   ├── router/      # Cấu hình điều hướng React Router
│   │   ├── services/    # Tầng gọi API kết nối Backend
│   │   ├── store/       # Quản lý state toàn cục
│   │   ├── types/       # Khai báo TypeScript types / interfaces
│   │   ├── ui/          # Components tái sử dụng và Layouts
│   │   └── utils/       # Tiện ích bổ trợ (helpers, formatters)
│   ├── package.json     # Quản lý dependencies & scripts Frontend
│   └── vite.config.ts   # Cấu hình Vite & Tailwind CSS
├── src/                 # Mã nguồn Backend (Spring Boot + Java)
│   ├── main/
│   │   ├── java/        # Controller, Service, Repository, Entity/Model
│   │   └── resources/   # File cấu hình (application.properties) & static resources
│   └── test/            # Mã nguồn kiểm thử (Unit test, Integration test)
├── docs/                # Tài liệu chi tiết của dự án
├── pom.xml              # File cấu hình build Maven cho Backend
└── README.md            # Tài liệu tổng quan dự án
```

> Chi tiết phân rã kiến trúc xem thêm tại: [docs/Architecture.md](docs/Architecture.md).

---

## Yêu cầu hệ thống

Trước khi bắt đầu cài đặt, đảm bảo máy của bạn đã cài đặt các công cụ sau:

- **Git** (để clone và quản lý mã nguồn)
- **Java Development Kit (JDK):** Phiên bản **17** trở lên
- **Node.js:** Phiên bản **18.x** hoặc **20.x+**
- **npm:** Đi kèm Node.js (hoặc `yarn` / `pnpm`)
- **Maven:** Khuyến nghị dùng trực tiếp script `./mvnw` tích hợp sẵn trong repo

---

## Hướng dẫn cài đặt & Khởi chạy

### 1. Clone mã nguồn
```bash
git clone <URL_REPO_PLANTCARE>
cd plantcare
```

### 2. Khởi chạy Backend (Spring Boot)
Tại thư mục gốc của dự án:

- **Linux / macOS:**
  ```bash
  ./mvnw spring-boot:run
  ```
- **Windows (CMD / PowerShell):**
  ```bat
  mvnw.cmd spring-boot:run
  ```

> Mặc định Backend server sẽ lắng nghe tại `http://localhost:8080`.

### 3. Khởi chạy Frontend (React + Vite)
Mở một terminal mới và di chuyển vào thư mục `client`:

```bash
cd client

# Cài đặt các thư viện phụ thuộc
npm install

# Khởi chạy máy chủ phát triển
npm run dev
```

> Mở trình duyệt và truy cập theo đường dẫn hiển thị trên terminal (thường là `http://localhost:5173`).
