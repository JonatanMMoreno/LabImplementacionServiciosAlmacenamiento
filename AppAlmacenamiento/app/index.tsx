import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  Button,
  Image,
  ActivityIndicator,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import { uploadFileToSupabase } from "../components/FileUploader";

interface FileData {
  uri: string;
  name: string;
  mimeType?: string;
}

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [file, setFile] = useState<FileData | null>(null);
  const [uploading, setUploading] = useState(false);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });
    if (!result.canceled) {
      setImage(result.assets[0].uri);
      setFile(null);
    }
  };

  const pickDocument = async () => {
    let result = await DocumentPicker.getDocumentAsync({});
    if (!result.canceled) {
      setFile({
        uri: result.assets[0].uri,
        name: result.assets[0].name,
        mimeType: result.assets[0].mimeType || "application/pdf",
      });
      setImage(null);
    }
  };

  const uploadContent = async () => {
    if (!image && !file) {
      Alert.alert("Error", "Selecciona al menos una imagen o un archivo");
      return;
    }

    setUploading(true);
    try {
      const uri = file ? file.uri : image;
      const name = file ? file.name : `image_${Date.now()}.jpg`;
      const mimeType = file ? file.mimeType || "application/pdf" : "image/jpeg";

      await uploadFileToSupabase(uri!, name, mimeType);

      Alert.alert("Éxito", "Archivo subido correctamente");
      setImage(null);
      setFile(null);
    } catch (err: any) {
      Alert.alert("Error de subida", err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Almacenamiento en Nube</Text>

      <Button
        title="Seleccionar Imagen"
        onPress={pickImage}
        disabled={uploading}
      />
      {image && <Image source={{ uri: image }} style={styles.preview} />}

      <View style={{ marginVertical: 10 }} />

      <Button
        title="Seleccionar Archivo (PDF/Doc)"
        onPress={pickDocument}
        disabled={uploading}
      />
      {file && <Text style={styles.fileName}>Archivo: {file.name}</Text>}

      <View style={{ marginVertical: 20 }} />

      {uploading ? (
        <ActivityIndicator size="large" color="#0000ff" />
      ) : (
        <Button
          title="Subir al servicio"
          onPress={uploadContent}
          color="green"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 20 },
  preview: { width: 200, height: 200, marginTop: 10, borderRadius: 10 },
  fileName: { marginTop: 10, color: "#555", fontStyle: "italic" },
});
