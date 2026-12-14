// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }) }));
vi.mock('./shrink-image', () => ({
  shrinkImage: vi.fn(async (file: Blob) => {
    if (file.size === 0) throw new Error('not an image');
    return new Blob(['small'], { type: 'image/webp' });
  }),
}));

const { usePhotoUpload } = await import('./use-photo-upload');

const photo = new File(['big photo'], 'me.jpg', { type: 'image/jpeg' });

describe('usePhotoUpload', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    refresh.mockClear();
  });

  it('uploads the shrunk photo and refreshes the page', async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ ok: true }));
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(() => usePhotoUpload('staff-1'));

    await act(() => result.current.upload(photo));

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('/api/clinicians/staff-1/photo');
    expect(init).toMatchObject({ method: 'PUT', headers: { 'content-type': 'image/webp' } });
    expect(refresh).toHaveBeenCalled();
    expect(result.current.error).toBeNull();
  });

  it("shows the server's reason when the upload is refused", async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          Response.json({ error: 'Only the practice owner can change photos.' }, { status: 403 }),
        ),
    );
    const { result } = renderHook(() => usePhotoUpload('staff-1'));

    await act(() => result.current.upload(photo));

    expect(result.current.error).toBe('Only the practice owner can change photos.');
    expect(refresh).not.toHaveBeenCalled();
  });

  it('never uploads a file the browser cannot read as an image', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(() => usePhotoUpload('staff-1'));

    await act(() => result.current.upload(new File([], 'empty.jpg')));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.current.error).toBe('Please choose a JPG, PNG or WebP photo.');
  });
});
