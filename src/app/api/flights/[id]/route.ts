import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const flight = await prisma.flightEntry.findUnique({
    where: { id },
    include: { aircraft: true },
  });

  if (!flight) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  return Response.json(flight);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  const flight = await prisma.flightEntry.update({
    where: { id },
    data: body,
    include: { aircraft: true },
  });

  return Response.json(flight);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.flightEntry.delete({ where: { id } });
  return new Response(null, { status: 204 });
}
