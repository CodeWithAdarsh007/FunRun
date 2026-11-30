import * as Picker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";

export async function pickAvatar(camera = false) {
  if (camera) {
    const permission = await Picker.requestCameraPermissionsAsync();
    if (!permission.granted)
      throw Error(
        permission.canAskAgain
          ? "Allow Camera to take a photo."
          : "Enable FunRun’s camera permission in system settings.",
      );
  }
  const options: Picker.ImagePickerOptions = {
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 1,
  };
  const picked = camera
    ? await Picker.launchCameraAsync(options)
    : await Picker.launchImageLibraryAsync(options);
  if (picked.canceled) return undefined;
  const asset = picked.assets[0];
  if (
    !asset ||
    (asset.type && asset.type !== "image") ||
    (asset.mimeType &&
      !/^image\/(jpeg|png|webp|heic|heif|avif|gif)$/i.test(asset.mimeType))
  )
    throw Error("Choose a supported still photo.");
  const context = ImageManipulator.manipulate(asset.uri);
  const edge = Math.min(asset.width, asset.height);
  if (edge < 1) throw Error("Could not read the photo.");
  if (asset.width !== asset.height)
    context.crop({
      originX: Math.floor((asset.width - edge) / 2),
      originY: Math.floor((asset.height - edge) / 2),
      width: edge,
      height: edge,
    });
  const rendered = await context
    .resize({ width: 512, height: 512 })
    .renderAsync();
  const result = await rendered.saveAsync({
    format: SaveFormat.JPEG,
    compress: 0.82,
    base64: true,
  });
  const jpeg = Uint8Array.from(globalThis.atob(result.base64 ?? ""), (ch) =>
    ch.charCodeAt(0),
  );
  if (
    jpeg.length < 4 ||
    jpeg.length > 2097152 ||
    jpeg[0] !== 255 ||
    jpeg[1] !== 216 ||
    jpeg[2] !== 255
  )
    throw Error("Could not prepare a JPEG under 2 MB.");
  return { uri: result.uri, bytes: jpeg.buffer };
}
