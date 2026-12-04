import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import ContactCard from '../../components/ContactCard';
import { Card } from '../../components/FormBits';
import type { MoreStackParamList } from '../../navigation/types';
import { useSuppliers } from '../../suppliers/store';
import { colors } from '../../theme';

type Props = NativeStackScreenProps<MoreStackParamList, 'SupplierDetail'>;

export default function SupplierDetailScreen({ navigation, route }: Props) {
  const { suppliers } = useSuppliers();
  const supplier = suppliers.find(s => s.id === route.params.supplierId);

  if (!supplier) {
    return (
      <View style={styles.screen}>
        <AppBar title="Supplier" onBack={() => navigation.goBack()} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <AppBar title={supplier.name} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content}>
        <ContactCard contact={supplier} />
        <Card style={styles.card}>
          <Text style={styles.heading}>Purchases (0)</Text>
          <Text style={styles.none}>No purchases yet</Text>
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { padding: 16, gap: 12 },
  card: { borderRadius: 12, padding: 16 },
  heading: { fontSize: 16, fontWeight: '800', color: colors.text },
  none: { marginTop: 8, color: colors.muted },
});
