import { NextResponse } from "next/server";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { query } from "@/lib/db";
import type { UpdateTagsBody, Tags } from "@/types/tags";

type TagRow = Tags & RowDataPacket;

// กำหนด Type ของ params สำหรับ Next.js 15+
type RouteContext = {
  params: Promise<{ id: string }>;
};

// ---------- GET /api/tags/{id} : ดึงข้อมูลแท็กตาม id ----------
export async function GET(
  request: Request,
  { params }: RouteContext
): Promise<NextResponse> {
  const { id } = await params;

  const tags = await query<TagRow[]>({
    query: "SELECT * FROM tag WHERE id = ?", // แก้จาก tags เป็น tag
    values: [id],
  });

  if (tags.length === 0) {
    return NextResponse.json({ message: "ไม่พบข้อมูล" }, { status: 404 });
  }

  return NextResponse.json(tags, { status: 200 });
}

// ---------- PUT /api/tags/{id} : แก้ไขข้อมูลแท็กตาม id ----------
export async function PUT(
  request: Request,
  { params }: RouteContext
): Promise<NextResponse> {
  const { id } = await params;
  const { tag_name }: UpdateTagsBody = await request.json();

  const result = await query<ResultSetHeader>({
    query: "UPDATE tag SET tag_name = ? WHERE id = ?", // แก้จาก tags เป็น tag
    values: [tag_name, id],
  });

  const success = result.affectedRows > 0;
  return NextResponse.json(
    {
      message: success ? "success" : "error",
      status: success ? 200 : 404,
      tag: { id: Number(id), tag_name },
    },
    { status: success ? 200 : 404 }
  );
}

// ---------- DELETE /api/tags/{id} : ลบเรคคอร์ดตาม id ----------
export async function DELETE(
  request: Request,
  { params }: RouteContext
): Promise<NextResponse> {
  const { id } = await params;

  const result = await query<ResultSetHeader>({
    query: "DELETE FROM tag WHERE id = ?", // แก้จาก tags เป็น tag
    values: [id],
  });

  const success = result.affectedRows > 0;
  return NextResponse.json(
    {
      message: success ? "success" : "error",
      status: success ? 200 : 404,
      tag: { id: Number(id) },
    },
    { status: success ? 200 : 404 }
  );
}