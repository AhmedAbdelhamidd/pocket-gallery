// utils/imageStore.ts – keeps a copy of a saved picture on the phone,
// so saved works also show their picture without a network.
// expo-file-system does not work in the browser: there we skip the copy.
import { Platform } from "react-native";
import { Directory, File, Paths } from "expo-file-system";

const folderName = "saved-pictures";

export async function downloadPicture(id: number, url: string): Promise<string | null> {
  if (Platform.OS === "web") return null;
  try {
    const folder = new Directory(Paths.document, folderName);
    if (!folder.exists) folder.create({ idempotent: true });
    const target = new File(folder, id + ".jpg");
    if (target.exists) return target.uri;
    const file = await File.downloadFileAsync(url, target);
    return file.uri;
  } catch {
    // No network or no space: the work is still saved, only without a local picture.
    return null;
  }
}

export function deletePicture(uri: string | null) {
  if (!uri || Platform.OS === "web") return;
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // The file is already gone: nothing to do.
  }
}
