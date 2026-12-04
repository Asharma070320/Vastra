import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import { Card, NavRow } from '../../components/FormBits';
import Icon from '../../components/Icon';
import ScreenSheet from '../../components/ScreenSheet';
import SearchPill from '../../components/SearchPill';
import type { MoreStackParamList } from '../../navigation/types';
import { openCount, searchFaqs } from '../../support/support';
import { useSupport } from '../../support/store';
import { colors } from '../../theme';

type Props = NativeStackScreenProps<MoreStackParamList, 'Support'>;

export default function SupportScreen({ navigation }: Props) {
  const { tickets } = useSupport();
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const faqs = searchFaqs(query);
  const open = openCount(tickets);

  return (
    <ScreenSheet
      header={
        <AppBar title="Support" onBack={() => navigation.goBack()}>
          <SearchPill
            value={query}
            onChangeText={setQuery}
            placeholder="Search help articles"
          />
        </AppBar>
      }
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <View style={styles.links}>
          <NavRow
            title="MY TICKETS"
            subtitle={
              tickets.length === 0
                ? 'No tickets yet'
                : `${open} open of ${tickets.length}`
            }
            onPress={() => navigation.navigate('Tickets')}
          />
          <NavRow
            title="RAISE A TICKET"
            subtitle="Cannot find your answer? Tell us"
            onPress={() => navigation.navigate('NewTicket')}
          />
        </View>

        <Text style={styles.heading}>Frequently asked questions</Text>
        {faqs.length === 0 ? (
          <Text style={styles.empty}>No matching articles</Text>
        ) : (
          faqs.map(faq => {
            const expanded = faq.id === openId;
            return (
              <Card key={faq.id} style={styles.faq}>
                <Pressable
                  style={styles.question}
                  accessibilityRole="button"
                  accessibilityState={{ expanded }}
                  onPress={() => setOpenId(expanded ? null : faq.id)}
                >
                  <Text style={styles.questionText}>{faq.question}</Text>
                  <Icon
                    name={expanded ? 'chevron-up' : 'chevron-down'}
                    size={20}
                    color={colors.muted}
                  />
                </Pressable>
                {expanded ? (
                  <Text style={styles.answer}>{faq.answer}</Text>
                ) : null}
              </Card>
            );
          })
        )}
      </ScrollView>
    </ScreenSheet>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 10, paddingBottom: 32 },
  links: { marginTop: -10, marginHorizontal: -16 },
  heading: {
    marginTop: 18,
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
  },
  empty: { fontSize: 14, color: colors.muted },
  faq: { borderRadius: 12, padding: 0, marginTop: 0 },
  question: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 8,
  },
  questionText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  answer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
});
