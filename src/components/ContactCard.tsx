import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Alert,
  Platform,
} from "react-native";
import { Contact } from "../types";

interface ContactCardProps {
  contact: Contact;
}

export const ContactCard: React.FC<ContactCardProps> = ({ contact }) => {
  const handleCall = () => {
    Alert.alert(
      "Appeler " + contact.name,
      `Voulez-vous appeler ${contact.name} (${contact.role}) ?`,
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Appeler",
          onPress: () => Linking.openURL(`tel:${contact.phone}`),
        },
      ]
    );
  };

  const getIcon = (role: string) => {
    if (role.includes("Coordination")) return "🎯";
    if (role.includes("technique") || role.includes("Assistance")) return "🔧";
    if (role.includes("Dépannage")) return "🚨";
    if (role.includes("Sécurité")) return "🛡️";
    return "📞";
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={handleCall}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>{getIcon(contact.role)}</Text>
      </View>

      <View style={styles.info}>
        <Text style={styles.name}>{contact.name}</Text>
        <Text style={styles.role}>{contact.role}</Text>
        <View style={styles.phoneContainer}>
          <Text style={styles.phoneIcon}>📱</Text>
          <Text style={styles.phone}>{contact.phone}</Text>
        </View>
      </View>

      <View style={styles.callButton}>
        <Text style={styles.callButtonText}>Appeler</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: "white",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: "#4CAF50",
    alignItems: "center",
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#E8F5E9",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  icon: {
    fontSize: 28,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1A1A1A",
    marginBottom: 4,
  },
  role: {
    fontSize: 13,
    color: "#666",
    marginBottom: 6,
  },
  phoneContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  phoneIcon: {
    fontSize: 12,
  },
  phone: {
    fontSize: 14,
    color: "#2E7D32",
    fontWeight: "600",
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
  },
  callButton: {
    backgroundColor: "#4CAF50",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginLeft: 8,
  },
  callButtonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 13,
  },
});
