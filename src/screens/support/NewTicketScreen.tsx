import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import Chip from '../../components/Chip';
import { Field } from '../../components/FormBits';
import { useDiscardGuard } from '../../hooks/useDiscardGuard';
import { useSaveAndLeave } from '../../hooks/useSaveAndLeave';
import {
  MESSAGE_MAX,
  SUBJECT_MAX,
  TicketErrors,
  validateTicket,
} from '../../support/support';
import { pickAttachment } from '../../support/pickAttachment';
import { useSupport } from '../../support/store';
import AttachmentChip, { AttachButton } from './AttachmentChip';
import { TICKET_CATEGORIES } from '../../support/types';
import type { NewTicket } from '../../support/types';
import { colors } from '../../theme';

const EMPTY: NewTicket = { subject: '', category: 'Other', message: '' };

export default function NewTicketScreen() {
  const navigation = useNavigation();
  const { createTicket } = useSupport();
  const [form, setForm] = useState<NewTicket>(EMPTY);
  const [errors, setErrors] = useState<TicketErrors>({});

  const allowLeaving = useDiscardGuard(
    !!(form.subject || form.message),
    'Discard ticket?',
  );
  const { saving, save: saveAndLeave } = useSaveAndLeave(allowLeaving);

  const set = <K extends keyof NewTicket>(key: K, value: NewTicket[K]) => {
    setForm(current => ({ ...current, [key]: value }));
    setErrors(current => ({ ...current, [key]: undefined }));
  };

  const save = () => {
    const found = validateTicket(form);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    saveAndLeave(() => createTicket(form));
  };

  return (
    <View style={styles.screen}>
      <AppBar title="Raise a Ticket" onBack={() => navigation.goBack()} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.form}
      >
        <Text style={styles.heading}>Topic</Text>
        <View style={styles.chips}>
          {TICKET_CATEGORIES.map(category => (
            <Chip
              key={category}
              label={category}
              on={form.category === category}
              onPress={() => set('category', category)}
            />
          ))}
        </View>

        <Field
          label="Subject"
          required
          value={form.subject}
          onChangeText={text => set('subject', text)}
          maxLength={SUBJECT_MAX + 20}
          error={errors.subject}
        />
        <Field
          label="What happened?"
          required
          value={form.message}
          onChangeText={text => set('message', text)}
          maxLength={MESSAGE_MAX + 100}
          multiline
          textAlignVertical="top"
          style={styles.message}
          error={errors.message}
        />
        {form.attachment ? (
          <AttachmentChip
            attachment={form.attachment}
            onRemove={() => set('attachment', undefined)}
          />
        ) : (
          <AttachButton
            onPress={async () => {
              const file = await pickAttachment();
              if (file) {
                set('attachment', file);
              }
            }}
          />
        )}
      </ScrollView>
      <BottomButton
        label={saving ? 'SENDING...' : 'SUBMIT TICKET'}
        onPress={save}
        disabled={saving}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.card },
  form: { padding: 16, paddingTop: 24 },
  heading: { fontSize: 13, fontWeight: '700', color: colors.muted },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
    marginBottom: 8,
  },
  message: { minHeight: 120 },
});
