import { Capacitor } from '@capacitor/core';

/** Hands a text file to the person. Answers false when they closed the share sheet without picking anywhere. */
export async function shareFile(name: string, body: string): Promise<boolean> {
  if (Capacitor.isNativePlatform()) {
    const [{ Filesystem, Directory, Encoding }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')]);
    const { uri } = await Filesystem.writeFile({ path: name, data: body, directory: Directory.Cache, encoding: Encoding.UTF8 });
    try { await Share.share({ title: name, files: [uri] }); return true; } catch (e) {
      if (/cancel/i.test(e instanceof Error ? e.message : String(e))) return false;
      throw e;
    }
  }
  const a = document.createElement('a'), url = URL.createObjectURL(new Blob([body], { type: 'application/json' }));
  a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
