import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Animated,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Obstacle } from "../types";
import { ObstacleCard } from "../components/ObstacleCard";
import { ContactCard } from "../components/ContactCard";
import { getObstacles, deleteObstacle } from "../services/storage";
import { CONTACTS } from "../constants/contacts";

type RootStackParamList = {
  Home: undefined;
  AddObstacle: undefined;
};

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const fabScale = new Animated.Value(1);

  const loadObstacles = async () => {
    const data = await getObstacles();
    const sorted = data.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    setObstacles(sorted);
  };

  useFocusEffect(
    useCallback(() => {
      loadObstacles();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadObstacles();
    setRefreshing(false);
  };

  const handleDelete = async (id: string) => {
    await deleteObstacle(id);
    await loadObstacles();
  };

  const handleFabPress = () => {
    Animated.sequence([
      Animated.timing(fabScale, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(fabScale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
    navigation.navigate("AddObstacle");
  };

  const obstaclesWithGPS = obstacles.filter(
    (o) => o.latitude && o.longitude
  ).length;
  const obstaclesWithPhoto = obstacles.filter((o) => o.photoUri).length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.title}>🚛 Transport Exceptionnel</Text>
          <Text style={styles.subtitle}>Gestion des obstacles de parcours</Text>

          {obstacles.length > 0 && (
            <View style={styles.stats}>
              <View style={styles.statBadge}>
                <Text style={styles.statNumber}>{obstacles.length}</Text>
                <Text style={styles.statLabel}>Obstacles</Text>
              </View>
              <View style={styles.statBadge}>
                <Text style={styles.statNumber}>{obstaclesWithGPS}</Text>
                <Text style={styles.statLabel}>Avec GPS</Text>
              </View>
              <View style={styles.statBadge}>
                <Text style={styles.statNumber}>{obstaclesWithPhoto}</Text>
                <Text style={styles.statLabel}>Avec photo</Text>
              </View>
            </View>
          )}
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#FF8C00"]}
            tintColor="#FF8C00"
          />
        }
      >
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              ⚠️ Obstacles sur le parcours
            </Text>
            {obstacles.length > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{obstacles.length}</Text>
              </View>
            )}
          </View>

          {obstacles.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🛣️</Text>
              <Text style={styles.emptyTitle}>Aucun obstacle enregistré</Text>
              <Text style={styles.emptyText}>
                Commencez par ajouter un obstacle rencontré sur votre parcours
              </Text>
              <TouchableOpacity
                style={styles.emptyButton}
                onPress={() => navigation.navigate("AddObstacle")}
              >
                <Text style={styles.emptyButtonText}>
                  + Ajouter un obstacle
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            obstacles.map((obstacle, index) => (
              <ObstacleCard
                key={obstacle.id}
                obstacle={obstacle}
                onDelete={handleDelete}
                index={index}
              />
            ))
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>📞 Contacts utiles</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{CONTACTS.length}</Text>
            </View>
          </View>
          <Text style={styles.sectionSubtitle}>
            Numéros d'urgence et assistance disponibles 24h/24
          </Text>
          {CONTACTS.map((contact) => (
            <ContactCard key={contact.id} contact={contact} />
          ))}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      <Animated.View
        style={[styles.fabContainer, { transform: [{ scale: fabScale }] }]}
      >
        <TouchableOpacity
          style={styles.fab}
          onPress={handleFabPress}
          activeOpacity={0.8}
        >
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  header: {
    backgroundColor: "#FF8C00",
    paddingTop: 60,
    paddingBottom: 30,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: "#FF8C00",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  headerContent: {
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "white",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    color: "white",
    opacity: 0.95,
    marginBottom: 16,
  },
  stats: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 8,
  },
  statBadge: {
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    minWidth: 80,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: "bold",
    color: "white",
  },
  statLabel: {
    fontSize: 11,
    color: "white",
    opacity: 0.9,
    marginTop: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 20,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1A1A1A",
  },
  sectionSubtitle: {
    fontSize: 13,
    color: "#666",
    marginBottom: 16,
    marginTop: -4,
  },
  badge: {
    backgroundColor: "#FF8C00",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    minWidth: 28,
    alignItems: "center",
  },
  badgeText: {
    color: "white",
    fontSize: 13,
    fontWeight: "bold",
  },
  emptyState: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 40,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 20,
  },
  emptyButton: {
    backgroundColor: "#FF8C00",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  emptyButtonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 15,
  },
  fabContainer: {
    position: "absolute",
    bottom: 24,
    right: 24,
  },
  fab: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#FF8C00",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#FF8C00",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  fabText: {
    fontSize: 36,
    color: "white",
    fontWeight: "300",
    marginTop: -2,
  },
});
