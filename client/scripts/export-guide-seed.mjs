// Script chạy một lần: xuất data pack Cẩm nang (src/data/plantGuide) ra file seed cho backend.
//   cd client && node scripts/export-guide-seed.mjs [đường-dẫn-file-ra]
// Mặc định ghi ../src/main/resources/guides-seed.json. Mỗi phần tử có hình dạng giống
// GET /guides/{id}: mọi trường của thẻ + detail ĐÃ RESOLVE (thẻ không có chi tiết biên soạn
// riêng thì dùng chi tiết cơ bản sinh từ basicDetails), để dữ liệu y hệt giao diện hiện tại.
// Dùng Vite SSR để nạp data pack vì Node thuần không import được ảnh .jpg.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const clientDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outFile = resolve(
  process.argv[2] ?? resolve(clientDir, "../src/main/resources/guides-seed.json"),
);
const IMAGE_DIR = "plant-guide";

const server = await createServer({
  root: clientDir,
  configFile: false,
  appType: "custom",
  logLevel: "error",
  server: { middlewareMode: true },
});

try {
  const { PLANT_GUIDE, getDiseaseDetail, getCareGuideDetail } =
    await server.ssrLoadModule("/src/data/plantGuide/index.ts");

  const missingImages = new Set();
  const seed = PLANT_GUIDE.map((card) => {
    // imageUrl trong data pack là ảnh import qua Vite; API trả đường dẫn công khai trong public/.
    const imageName = basename(card.imageUrl.split("?")[0]);
    if (!existsSync(resolve(clientDir, "public", IMAGE_DIR, imageName))) {
      missingImages.add(imageName);
    }

    const detail =
      card.kind === "disease" ? getDiseaseDetail(card) : getCareGuideDetail(card);
    return { ...card, imageUrl: `/${IMAGE_DIR}/${imageName}`, detail };
  });

  if (missingImages.size > 0) {
    throw new Error(`Thiếu ảnh trong public/${IMAGE_DIR}: ${[...missingImages].join(", ")}`);
  }
  if (seed.length !== PLANT_GUIDE.length) {
    throw new Error(`Số thẻ xuất ra (${seed.length}) khác PLANT_GUIDE (${PLANT_GUIDE.length})`);
  }

  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, `${JSON.stringify(seed, null, 2)}\n`, "utf8");

  const byKind = seed.reduce((acc, item) => {
    acc[item.kind] = (acc[item.kind] ?? 0) + 1;
    return acc;
  }, {});
  const dates = seed.map((item) => item.publishedAt);
  const duplicateDates = dates.length - new Set(dates).size;

  console.log(`Đã ghi ${seed.length} thẻ vào ${outFile}`);
  console.log(`Theo kind: ${JSON.stringify(byKind)}`);
  console.log(`Số thẻ có publishedAt trùng với thẻ khác: ${duplicateDates}`);
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await server.close();
}
