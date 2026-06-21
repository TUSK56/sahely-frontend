
export async function uploadFile(file: File): Promise<string> {
  console.warn("[uploads] uploadFile placeholder — this should be replaced with actual upload logic");
  return URL.createObjectURL(file);
}