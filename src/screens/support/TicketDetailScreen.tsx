import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import { Card } from '../../components/FormBits';
import StatusBadge from '../../components/StatusBadge';
import type { MoreStackParamList } from '../../navigation/types';
import { formatDateTime } from '../../orders/dates';
import { STATUS_LABEL, validateReply } from '../../support/support';
import { pickAttachment } from '../../support/pickAttachment';
import { useSupport } from '../../support/store';
import type { Attachment } from '../../support/types';
import AttachmentChip, { AttachButton } from './AttachmentChip';
import { colors } from '../../theme';

type Props = NativeStackScreenProps<MoreStackParamList, 'TicketDetail'>;

const fail = () =>
  Alert.alert('Could not update', 'Something went wrong. Please try again.');

export default function TicketDetailScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { tickets, reply, setStatus } = useSupport();
  const ticket = tickets.find(t => t.id === route.params.ticketId);
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [attachment, setAttachment] = useState<Attachment | undefined>();

  if (!ticket) {
    return (
      <View style={styles.screen}>
        <AppBar title="Ticket" onBack={() => navigation.goBack()} />
      </View>
    );
  }

  const closed = ticket.status === 'closed';

  const send = async () => {
    const problem = validateReply(text, attachment);
    if (problem) {
      setError(problem);
      return;
    }
    setSending(true);
    try {
      await reply(ticket.id, text, attachment);
      setText('');
      setAttachment(undefined);
      setError(null);
    } catch {
      fail();
    } finally {
      setSending(false);
    }
  };

  const toggle = () => {
    const run = () =>
      setStatus(ticket.id, closed ? 'open' : 'closed').catch(fail);
    if (closed) {
      run();
      return;
    }
    Alert.alert('Close this ticket?', 'You can reopen it any time.', [
      { text: 'Keep open', style: 'cancel' },
      { text: 'Close ticket', onPress: run },
    ]);
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding">
      <AppBar title={ticket.number} onBack={() => navigation.goBack()} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <Card style={styles.card}>
          <StatusBadge
            label={STATUS_LABEL[ticket.status]}
            tone={closed ? 'neutral' : 'success'}
          />
          <Text style={styles.subject}>{ticket.subject}</Text>
          <Text style={styles.meta}>
            {ticket.category} · opened {formatDateTime(ticket.createdAt)}
          </Text>
          <Pressable onPress={toggle} style={styles.toggle}>
            <Text style={styles.toggleText}>
              {closed ? 'REOPEN TICKET' : 'CLOSE TICKET'}
            </Text>
          </Pressable>
        </Card>

        {ticket.messages.map(message => (
          <View key={message.id} style={styles.bubble}>
            {message.text ? (
              <Text style={styles.bubbleText}>{message.text}</Text>
            ) : null}
            {message.attachment ? (
              <AttachmentChip attachment={message.attachment} />
            ) : null}
            <Text style={styles.bubbleTime}>{formatDateTime(message.at)}</Text>
          </View>
        ))}

        <Text style={styles.note}>
          Replies from Sparkroot will appear here once support is connected.
        </Text>
      </ScrollView>

      <View style={[styles.composer, { paddingBottom: 12 + insets.bottom }]}>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {attachment ? (
          <AttachmentChip
            attachment={attachment}
            onRemove={() => setAttachment(undefined)}
          />
        ) : (
          <AttachButton
            onPress={async () => {
              const file = await pickAttachment();
              if (file) {
                setAttachment(file);
              }
            }}
          />
        )}
        <View style={styles.row}>
          <TextInput
            value={text}
            onChangeText={value => {
              setText(value);
              setError(null);
            }}
            placeholder={closed ? 'Reply to reopen' : 'Write a message'}
            placeholderTextColor={colors.muted}
            multiline
            style={styles.input}
          />
          <Pressable
            style={[styles.send, sending && styles.sendDisabled]}
            onPress={send}
            disabled={sending}
            accessibilityRole="button"
            accessibilityLabel="Send message"
          >
            <Text style={styles.sendText}>SEND</Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { padding: 16, gap: 12, paddingBottom: 24 },
  card: { borderRadius: 12, padding: 16, marginTop: 0 },
  subject: {
    marginTop: 10,
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
  },
  meta: { marginTop: 2, fontSize: 13, color: colors.muted },
  toggle: { marginTop: 14, alignSelf: 'flex-start' },
  toggleText: { fontSize: 13, fontWeight: '800', color: colors.primary },
  bubble: {
    alignSelf: 'flex-end',
    maxWidth: '85%',
    backgroundColor: colors.primaryLight,
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  bubbleText: { fontSize: 15, color: colors.text },
  bubbleTime: { marginTop: 4, fontSize: 11, color: colors.muted },
  note: { fontSize: 13, color: colors.muted, textAlign: 'center' },
  composer: {
    padding: 12,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  error: { color: colors.error, fontSize: 12, marginBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  input: {
    flex: 1,
    maxHeight: 110,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 15,
    color: colors.text,
  },
  send: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendDisabled: { opacity: 0.6 },
  sendText: { color: colors.onPrimary, fontWeight: '800', fontSize: 13 },
});
