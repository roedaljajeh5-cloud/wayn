import * as XLSX from "xlsx";

// قراءة ملف Excel وتحويله إلى قائمة محلات
export async function readShopsExcel(file) {
  const buffer = await file.arrayBuffer();

  const workbook = XLSX.read(buffer, {
    type: "array",
  });

  const sheet = workbook.Sheets[workbook.SheetNames[0]];

  if (!sheet) {
    throw new Error("ملف Excel لا يحتوي على ورقة بيانات");
  }

  const rows = XLSX.utils.sheet_to_json(sheet, {
    defval: "",
    raw: false,
  });

  return rows
    .map((row, index) => {
      const shop = {
        name: String(row["اسم المحل"] || row["name"] || "").trim(),
        category: String(row["التصنيف"] || row["category"] || "").trim(),
        phone: String(row["رقم الهاتف"] || row["phone"] || "").trim(),
        address: String(row["العنوان"] || row["address"] || "").trim(),
        hours: String(row["ساعات العمل"] || row["hours"] || "").trim(),
        description: String(row["الوصف"] || row["description"] || "").trim(),
        lat: row["خط العرض"] || row["lat"] || null,
        lng: row["خط الطول"] || row["lng"] || null,
        approved: false,
      };

      return {
        ...shop,
        excelRow: index + 2,
        valid: Boolean(shop.name && shop.category && shop.address),
      };
    })
    .filter((shop) => shop.name);
}