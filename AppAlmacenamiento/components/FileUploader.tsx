import { supabase } from "../lib/storageclient";

export const uploadFileToSupabase = async (fileUri: string, fileName: string, mimeType: string) => {
  try {
    const formData = new FormData();
    
    formData.append('file', {
      uri: fileUri,
      name: fileName,
      type: mimeType,
    } as any);

    // Subida directa
    const { data, error } = await supabase.storage
      .from('mis-archivos')
      .upload(fileName, formData, {
        contentType: mimeType,
      });

    if (error) throw error;
    return data;
  } catch (error: any) {

    console.error("Error en upload:", error);

    throw new Error(error.message);

  }
};