import { deletePhoto, servePhoto, uploadPhoto } from '@/features/practice';

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  return servePhoto((await params).id);
}

export async function PUT(request: Request, { params }: Context) {
  return uploadPhoto((await params).id, request);
}

export async function DELETE(_request: Request, { params }: Context) {
  return deletePhoto((await params).id);
}
