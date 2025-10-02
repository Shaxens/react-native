import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import * as Location from "expo-location";
import * as ImagePicker from "expo-image-picker";
import { addObstacle } from "../services/storage";

type RootStackParamList = {
  Home: undefined;
  AddObstacle: undefined;
};

type Props = NativeStackScreenProps<RootStackParamList, "AddObstacle">;

export const AddObstacleScreen: React.FC<Props> = ({ navigation }) => {
  const [description, setDescription] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [photoUri, setPhotoUri] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const validateCoordinates = (lat: string, lng: string): boolean => {
    const latNum = parseFloat(lat);
    const lngNum = parseFloat(lng);

    if (isNaN(latNum) || isNaN(lngNum)) return false;
    if (latNum < -90 || latNum > 90) return false;
    if (lngNum < -180 || lngNum > 180) return false;

    return true;
  };

  const getCurrentLocation = async () => {
    try {
      setLoading(true);

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "❌ Permission refusée",
          "L'accès à la localisation est nécessaire pour utiliser le GPS.",
          [{ text: "OK" }]
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setLatitude(location.coords.latitude.toFixed(6));
      setLongitude(location.coords.longitude.toFixed(6));

      Alert.alert(
        "✅ Position récupérée",
        `Latitude: ${location.coords.latitude.toFixed(
          6
        )}\nLongitude: ${location.coords.longitude.toFixed(6)}`,
        [{ text: "OK" }]
      );
    } catch (error) {
      Alert.alert(
        "❌ Erreur GPS",
        "Impossible de récupérer votre position. Vérifiez que le GPS est activé.",
        [{ text: "OK" }]
      );
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "❌ Permission refusée",
          "L'accès à l'appareil photo est nécessaire.",
          [{ text: "OK" }]
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("❌ Erreur", "Impossible d'accéder à l'appareil photo.");
      console.error(error);
    }
  };

  const pickImage = async () => {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "❌ Permission refusée",
          "L'accès à la galerie est nécessaire.",
          [{ text: "OK" }]
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("❌ Erreur", "Impossible d'accéder à la galerie.");
      console.error(error);
    }
  };

  const handleSave = async () => {
    // Validation
    if (!description.trim()) {
      Alert.alert(
        "⚠️ Champ requis",
        "Veuillez entrer une description de l'obstacle."
      );
      return;
    }

    if (description.trim().length < 10) {
      Alert.alert(
        "⚠️ Description trop courte",
        "Veuillez entrer au moins 10 caractères."
      );
      return;
    }

    if ((latitude && !longitude) || (!latitude && longitude)) {
      Alert.alert(
        "⚠️ Coordonnées incomplètes",
        "Veuillez renseigner à la fois la latitude ET la longitude."
      );
      return;
    }

    if (latitude && longitude && !validateCoordinates(latitude, longitude)) {
      Alert.alert(
        "⚠️ Coordonnées invalides",
        "Veuillez vérifier les coordonnées GPS.\nLatitude: -90 à 90\nLongitude: -180 à 180"
      );
      return;
    }

    try {
      setSaving(true);

      const obstacle = {
        id: Date.now().toString(),
        description: description.trim(),
        latitude: latitude ? parseFloat(latitude) : undefined,
        longitude: longitude ? parseFloat(longitude) : undefined,
        photoUri,
        createdAt: new Date().toISOString(),
      };

      await addObstacle(obstacle);

      Alert.alert(
        "✅ Obstacle enregistré",
        "L'obstacle a été ajouté avec succès à votre parcours.",
        [
          {
            text: "OK",
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        "❌ Erreur",
        "Impossible d'enregistrer l'obstacle. Veuillez réessayer."
      );
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Text style={styles.backText}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.title}>⚠️ Nouvel Obstacle</Text>
        <Text style={styles.subtitle}>
          Renseignez les détails de l'obstacle rencontré
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <View style={styles.labelRow}>
            <Text style={styles.label}>1. Description de l'obstacle</Text>
            <View style={styles.requiredBadge}>
              <Text style={styles.requiredText}>Requis</Text>
            </View>
          </View>
          <TextInput
            style={[styles.textArea, !description && styles.inputEmpty]}
            value={description}
            onChangeText={setDescription}
            placeholder="Ex: Feu tricolore à démonter sur la D123, nécessite autorisation préfecture..."
            multiline
            numberOfLines={5}
            placeholderTextColor="#999"
            maxLength={500}
          />
          <Text style={styles.charCount}>
            {description.length}/500 caractères
          </Text>
        </View>

        <View style={styles.section}>
          <View style={styles.labelRow}>
            <Text style={styles.label}>2. Photo de l'obstacle</Text>
            <View style={styles.optionalBadge}>
              <Text style={styles.optionalText}>Optionnel</Text>
            </View>
          </View>
          <Text style={styles.hint}>
            Une photo aide à identifier l'obstacle rapidement
          </Text>

          {photoUri ? (
            <View style={styles.photoPreview}>
              <Image source={{ uri: photoUri }} style={styles.preview} />
              <View style={styles.photoActions}>
                <TouchableOpacity
                  style={styles.photoActionButton}
                  onPress={takePhoto}
                >
                  <Text style={styles.photoActionText}>📷 Reprendre</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.photoActionButton, styles.deletePhotoButton]}
                  onPress={() => setPhotoUri(undefined)}
                >
                  <Text style={styles.deletePhotoText}>🗑️ Supprimer</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.photoButton} onPress={takePhoto}>
                <Text style={styles.photoButtonIcon}>📷</Text>
                <Text style={styles.photoButtonText}>Prendre photo</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.photoButton} onPress={pickImage}>
                <Text style={styles.photoButtonIcon}>🖼️</Text>
                <Text style={styles.photoButtonText}>Galerie</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.labelRow}>
            <Text style={styles.label}>3. Localisation GPS</Text>
            <View style={styles.optionalBadge}>
              <Text style={styles.optionalText}>Optionnel</Text>
            </View>
          </View>
          <Text style={styles.hint}>
            Enregistrez la position exacte de l'obstacle
          </Text>

          <TouchableOpacity
            style={styles.gpsButton}
            onPress={getCurrentLocation}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <Text style={styles.gpsButtonIcon}>📍</Text>
                <Text style={styles.gpsButtonText}>
                  Utiliser ma position actuelle
                </Text>
              </>
            )}
          </TouchableOpacity>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>ou saisir manuellement</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.coordRow}>
            <View style={styles.coordInput}>
              <Text style={styles.coordLabel}>📐 Latitude</Text>
              <TextInput
                style={[
                  styles.input,
                  latitude &&
                    !validateCoordinates(latitude, longitude || "0") &&
                    styles.inputError,
                ]}
                value={latitude}
                onChangeText={setLatitude}
                placeholder="48.8566"
                keyboardType="numeric"
                placeholderTextColor="#999"
              />
              <Text style={styles.coordHint}>-90 à 90</Text>
            </View>
            <View style={styles.coordInput}>
              <Text style={styles.coordLabel}>📐 Longitude</Text>
              <TextInput
                style={[
                  styles.input,
                  longitude &&
                    !validateCoordinates(latitude || "0", longitude) &&
                    styles.inputError,
                ]}
                value={longitude}
                onChangeText={setLongitude}
                placeholder="2.3522"
                keyboardType="numeric"
                placeholderTextColor="#999"
              />
              <Text style={styles.coordHint}>-180 à 180</Text>
            </View>
          </View>
        </View>

        {description && (
          <View style={styles.summary}>
            <Text style={styles.summaryTitle}>📋 Résumé</Text>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryIcon}>✅</Text>
              <Text style={styles.summaryText}>Description renseignée</Text>
            </View>
            {photoUri && (
              <View style={styles.summaryItem}>
                <Text style={styles.summaryIcon}>✅</Text>
                <Text style={styles.summaryText}>Photo ajoutée</Text>
              </View>
            )}
            {latitude && longitude && (
              <View style={styles.summaryItem}>
                <Text style={styles.summaryIcon}>✅</Text>
                <Text style={styles.summaryText}>GPS enregistré</Text>
              </View>
            )}
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.saveButton,
            (!description || saving) && styles.saveButtonDisabled,
          ]}
          onPress={handleSave}
          disabled={!description || saving}
        >
          {saving ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
              <Text style={styles.saveButtonIcon}>💾</Text>
              <Text style={styles.saveButtonText}>Enregistrer l'obstacle</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  header: {
    backgroundColor: "#FF8C00",
    padding: 20,
    paddingTop: 60,
    paddingBottom: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  backButton: {
    marginBottom: 12,
    alignSelf: "flex-start",
  },
  backText: {
    color: "white",
    fontSize: 16,
    fontWeight: "500",
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "white",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: "white",
    opacity: 0.95,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    padding: 16,
    paddingTop: 20,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  label: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1A1A1A",
  },
  requiredBadge: {
    backgroundColor: "#FF5252",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  requiredText: {
    color: "white",
    fontSize: 11,
    fontWeight: "bold",
  },
  optionalBadge: {
    backgroundColor: "#E0E0E0",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  optionalText: {
    color: "#666",
    fontSize: 11,
    fontWeight: "bold",
  },
  hint: {
    fontSize: 13,
    color: "#666",
    marginBottom: 12,
    marginTop: -2,
  },
  textArea: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: "#333",
    minHeight: 120,
    textAlignVertical: "top",
    borderWidth: 2,
    borderColor: "#E0E0E0",
  },
  inputEmpty: {
    borderColor: "#FFE0B2",
  },
  inputError: {
    borderColor: "#FF5252",
  },
  charCount: {
    fontSize: 12,
    color: "#999",
    textAlign: "right",
    marginTop: 6,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 12,
  },
  photoButton: {
    flex: 1,
    backgroundColor: "white",
    borderRadius: 12,
    padding: 18,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#FF8C00",
  },
  photoButtonIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  photoButtonText: {
    color: "#FF8C00",
    fontSize: 14,
    fontWeight: "600",
  },
  photoPreview: {
    marginTop: 8,
  },
  preview: {
    width: "100%",
    height: 240,
    borderRadius: 12,
    marginBottom: 12,
  },
  photoActions: {
    flexDirection: "row",
    gap: 12,
  },
  photoActionButton: {
    flex: 1,
    backgroundColor: "#FF8C00",
    borderRadius: 10,
    padding: 12,
    alignItems: "center",
  },
  photoActionText: {
    color: "white",
    fontWeight: "600",
    fontSize: 14,
  },
  deletePhotoButton: {
    backgroundColor: "#FFEBEE",
  },
  deletePhotoText: {
    color: "#C62828",
    fontWeight: "600",
    fontSize: 14,
  },
  gpsButton: {
    backgroundColor: "#FF8C00",
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  gpsButtonIcon: {
    fontSize: 20,
  },
  gpsButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E0E0E0",
  },
  dividerText: {
    marginHorizontal: 12,
    color: "#999",
    fontSize: 13,
  },
  coordRow: {
    flexDirection: "row",
    gap: 12,
  },
  coordInput: {
    flex: 1,
  },
  coordLabel: {
    fontSize: 14,
    color: "#666",
    fontWeight: "600",
    marginBottom: 6,
  },
  input: {
    backgroundColor: "white",
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    color: "#333",
    borderWidth: 2,
    borderColor: "#E0E0E0",
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
  },
  coordHint: {
    fontSize: 11,
    color: "#999",
    marginTop: 4,
  },
  summary: {
    backgroundColor: "#E8F5E9",
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#4CAF50",
  },
  summaryTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#2E7D32",
    marginBottom: 10,
  },
  summaryItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  summaryIcon: {
    fontSize: 14,
    marginRight: 8,
  },
  summaryText: {
    fontSize: 14,
    color: "#2E7D32",
  },
  saveButton: {
    backgroundColor: "#4CAF50",
    borderRadius: 12,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    margin: 16,
    marginTop: 8,
    shadowColor: "#4CAF50",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    gap: 8,
  },
  saveButtonDisabled: {
    backgroundColor: "#BDBDBD",
    shadowOpacity: 0,
    elevation: 0,
  },
  saveButtonIcon: {
    fontSize: 20,
  },
  saveButtonText: {
    color: "white",
    fontSize: 17,
    fontWeight: "bold",
  },
});
