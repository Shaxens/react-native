import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Linking,
  Alert,
  Platform,
} from "react-native";
import { Obstacle } from "../types";

interface ObstacleCardProps {
  obstacle: Obstacle;
  onDelete: (id: string) => void;
  index: number;
}

export const ObstacleCard: React.FC<ObstacleCardProps> = ({
  obstacle,
  onDelete,
  index,
}) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60 * 60)
    );

    if (diffInHours < 1) return "Il y a quelques minutes";
    if (diffInHours < 24) return `Il y a ${diffInHours}h`;
    if (diffInHours < 48) return "Hier";

    return date.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const openLocation = () => {
    if (obstacle.latitude && obstacle.longitude) {
      const url = `https://www.google.com/maps/search/?api=1&query=${obstacle.latitude},${obstacle.longitude}`;
      Linking.openURL(url);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Supprimer l'obstacle",
      "Êtes-vous sûr de vouloir supprimer cet obstacle ? Cette action est irréversible.",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: () => onDelete(obstacle.id),
        },
      ]
    );
  };

  return (
    <View style={[styles.card, { marginTop: index === 0 ? 0 : 12 }]}>
      <View style={styles.cardHeader}>
        <View style={styles.indexBadge}>
          <Text style={styles.indexText}>#{index + 1}</Text>
        </View>
        <Text style={styles.timestamp}>{formatDate(obstacle.createdAt)}</Text>
      </View>

      {obstacle.photoUri && (
        <View style={styles.photoContainer}>
          <Image source={{ uri: obstacle.photoUri }} style={styles.photo} />
          <View style={styles.photoOverlay}>
            <Text style={styles.photoLabel}>📷 Photo jointe</Text>
          </View>
        </View>
      )}

      <View style={styles.descriptionContainer}>
        <View style={styles.descriptionIcon}>
          <Text style={styles.iconText}>⚠️</Text>
        </View>
        <Text style={styles.description}>{obstacle.description}</Text>
      </View>

      <View style={styles.infoRow}>
        {obstacle.latitude && obstacle.longitude ? (
          <View style={styles.infoBadge}>
            <Text style={styles.infoBadgeIcon}>✅</Text>
            <Text style={styles.infoBadgeText}>GPS enregistré</Text>
          </View>
        ) : (
          <View style={[styles.infoBadge, styles.infoBadgeWarning]}>
            <Text style={styles.infoBadgeIcon}>📍</Text>
            <Text style={[styles.infoBadgeText, styles.infoBadgeTextWarning]}>
              Sans GPS
            </Text>
          </View>
        )}

        {obstacle.photoUri ? (
          <View style={styles.infoBadge}>
            <Text style={styles.infoBadgeIcon}>✅</Text>
            <Text style={styles.infoBadgeText}>Photo</Text>
          </View>
        ) : (
          <View style={[styles.infoBadge, styles.infoBadgeWarning]}>
            <Text style={styles.infoBadgeIcon}>📷</Text>
            <Text style={[styles.infoBadgeText, styles.infoBadgeTextWarning]}>
              Sans photo
            </Text>
          </View>
        )}
      </View>

      {obstacle.latitude && obstacle.longitude && (
        <TouchableOpacity onPress={openLocation} style={styles.locationButton}>
          <View style={styles.locationContent}>
            <View>
              <Text style={styles.locationTitle}>📍 Localisation GPS</Text>
              <Text style={styles.locationCoords}>
                {obstacle.latitude.toFixed(6)}, {obstacle.longitude.toFixed(6)}
              </Text>
            </View>
            <View style={styles.mapButton}>
              <Text style={styles.mapButtonText}>Ouvrir →</Text>
            </View>
          </View>
        </TouchableOpacity>
      )}

      <View style={styles.actions}>
        <TouchableOpacity onPress={handleDelete} style={styles.deleteButton}>
          <Text style={styles.deleteIcon}>🗑️</Text>
          <Text style={styles.deleteText}>Supprimer</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderLeftWidth: 4,
    borderLeftColor: "#FF8C00",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  indexBadge: {
    backgroundColor: "#FF8C00",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  indexText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 13,
  },
  timestamp: {
    fontSize: 12,
    color: "#999",
  },
  photoContainer: {
    position: "relative",
    marginBottom: 12,
  },
  photo: {
    width: "100%",
    height: 200,
    borderRadius: 12,
  },
  photoOverlay: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  photoLabel: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },
  descriptionContainer: {
    flexDirection: "row",
    marginBottom: 12,
  },
  descriptionIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#FFF5E6",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  iconText: {
    fontSize: 18,
  },
  description: {
    flex: 1,
    fontSize: 15,
    color: "#333",
    lineHeight: 22,
    paddingTop: 4,
  },
  infoRow: {
    flexDirection: "row",
    marginBottom: 12,
    gap: 8,
  },
  infoBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8F5E9",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  infoBadgeWarning: {
    backgroundColor: "#FFF3E0",
  },
  infoBadgeIcon: {
    fontSize: 12,
  },
  infoBadgeText: {
    fontSize: 12,
    color: "#2E7D32",
    fontWeight: "600",
  },
  infoBadgeTextWarning: {
    color: "#E65100",
  },
  locationButton: {
    backgroundColor: "#FFF5E6",
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#FFE0B2",
  },
  locationContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  locationTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#E65100",
    marginBottom: 4,
  },
  locationCoords: {
    fontSize: 13,
    color: "#666",
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
  },
  mapButton: {
    backgroundColor: "#FF8C00",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  mapButtonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 13,
  },
  actions: {
    flexDirection: "row",
  },
  deleteButton: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#FFEBEE",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: "#FFCDD2",
  },
  deleteIcon: {
    fontSize: 16,
  },
  deleteText: {
    color: "#C62828",
    fontWeight: "600",
    fontSize: 14,
  },
});
