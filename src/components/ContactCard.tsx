import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
import { Card } from './FormBits';

type Contact = {
  phone: string;
  city: string;
  gstin: string;
  address: string;
};

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value || '-'}</Text>
    </View>
  );
}

/** Contact details of a customer or supplier, with call and WhatsApp. */
export default function ContactCard({
  contact,
  only,
}: {
  contact: Contact;
  /** Show just the mobile number, for people with no city, GSTIN or address. */
  only?: 'phone';
}) {
  return (
    <Card style={styles.card}>
      <Row label="Mobile" value={contact.phone} />
      {only === 'phone' ? null : (
        <>
          <Row label="City" value={contact.city} />
          <Row label="GSTIN" value={contact.gstin} />
          <Row label="Address" value={contact.address} />
        </>
      )}
      {contact.phone ? (
        <View style={styles.actions}>
          <Pressable
            style={styles.action}
            onPress={() => Linking.openURL(`tel:${contact.phone}`)}
          >
            <Text style={styles.actionText}>CALL</Text>
          </Pressable>
          <Pressable
            style={styles.action}
            onPress={() => Linking.openURL(`https://wa.me/91${contact.phone}`)}
          >
            <Text style={styles.actionText}>WHATSAPP</Text>
          </Pressable>
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 12, padding: 16 },
  row: { marginBottom: 12 },
  label: { fontSize: 12, color: colors.muted },
  value: { marginTop: 2, fontSize: 15, color: colors.text, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 10, marginTop: 4 },
  action: {
    flex: 1,
    height: 42,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: { color: colors.primary, fontWeight: '800', fontSize: 13 },
});
