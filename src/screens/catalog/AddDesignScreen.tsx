import React, { useCallback, useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { toCategoryPrices } from '../../catalog/categoryRows';
import { useCatalog } from '../../catalog/store';
import type { DesignDetails } from '../../catalog/types';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import { Field } from '../../components/FormBits';
import type { CatalogStackParamList } from '../../navigation/types';
import { useDiscardGuard } from '../../hooks/useDiscardGuard';
import { colors } from '../../theme';
import { decimalOnly } from '../../utils/input';
import AddCategoryTypeButton from './addDesign/AddCategoryTypeButton';
import AdditionalDetailSection from './addDesign/AdditionalDetailSection';
import CategoryPriceRow from './addDesign/CategoryPriceRow';
import PdfChip from './addDesign/PdfChip';
import PhotoHero from './addDesign/PhotoHero';
import TagChips from './addDesign/TagChips';
import { useCategoryRows } from './addDesign/useCategoryRows';
import { useDesignMedia } from './addDesign/useDesignMedia';
import { useTags } from './addDesign/useTags';
import VideoCard from './addDesign/VideoCard';

type Props = NativeStackScreenProps<CatalogStackParamList, 'AddDesign'>;

const EMPTY_DETAILS: DesignDetails = {
  hsn: '',
  gst: '',
  minStock: '',
  minOrder: '',
  setWise: false,
  outOfStock: false,
  samplePrice: '',
  sampleSource: '',
};

const detailKeys = Object.keys(EMPTY_DETAILS) as (keyof DesignDetails)[];

export default function AddDesignScreen({ navigation, route }: Props) {
  const { addDesign, categories } = useCatalog();

  const [name, setName] = useState('');
  const [nameError, setNameError] = useState('');
  const [salesPrice, setSalesPrice] = useState('');
  const [description, setDescription] = useState('');
  const [details, setDetails] = useState<DesignDetails>(EMPTY_DETAILS);
  const [recipe, setRecipe] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const media = useDesignMedia();
  const tags = useTags();
  const categoryRows = useCategoryRows(categories, salesPrice);

  const updateDetail = useCallback(
    <K extends keyof DesignDetails>(key: K, value: DesignDetails[K]) =>
      setDetails(current => ({ ...current, [key]: value })),
    [],
  );

  const dirty =
    !!(name || salesPrice || description || recipe || note || tags.input) ||
    tags.tags.length > 0 ||
    categoryRows.rows.length > 0 ||
    !!(media.imageUri || media.pdf || media.videoUri) ||
    detailKeys.some(key => details[key] !== EMPTY_DETAILS[key]);

  const allowLeaving = useDiscardGuard(dirty, 'Discard design?');

  // Values handed back by the Categories, Recipe and Note pages.
  const params = route.params;
  const selectCategories = categoryRows.select;
  useEffect(() => {
    if (params?.categoryIds) {
      selectCategories(params.categoryIds);
    }
  }, [params?.categoryIds, selectCategories]);
  useEffect(() => {
    if (params?.recipe !== undefined) {
      setRecipe(params.recipe);
    }
  }, [params?.recipe]);
  useEffect(() => {
    if (params?.note !== undefined) {
      setNote(params.note);
    }
  }, [params?.note]);

  const categoryName = (id: string) =>
    categories.find(c => c.id === id)?.name ?? 'Category';

  const save = async () => {
    if (saving) {
      return;
    }
    if (!name.trim()) {
      setNameError('Design name/number is required');
      return;
    }
    setSaving(true);
    try {
      await addDesign({
        name: name.trim(),
        salesPrice: salesPrice.trim(),
        description: description.trim(),
        categoryPrices: toCategoryPrices(categoryRows.rows, categories),
        tags: tags.finalTags(),
        imageUri: media.imageUri,
        pdfName: media.pdf?.name,
        pdfUri: media.pdf?.uri,
        videoUri: media.videoUri,
        hsn: details.hsn.trim(),
        gst: details.gst.trim(),
        minStock: details.minStock.trim(),
        minOrder: details.minOrder.trim(),
        setWise: details.setWise,
        outOfStock: details.outOfStock,
        samplePrice: details.samplePrice.trim(),
        sampleSource: details.sampleSource.trim(),
        recipe,
        note,
      });
      allowLeaving();
      navigation.goBack();
    } catch {
      setSaving(false);
      Alert.alert('Could not save', 'Something went wrong. Please try again.');
    }
  };

  return (
    <View style={styles.screen}>
      <AppBar title="Add New Design" onBack={() => navigation.goBack()} />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <PhotoHero
          imageUri={media.imageUri}
          hasPdf={!!media.pdf}
          onPickGallery={() => media.pickPhoto('gallery')}
          onPickPdf={media.pickPdf}
          onPickCamera={() => media.pickPhoto('camera')}
        />

        <View style={styles.form}>
          {media.pdf ? (
            <PdfChip name={media.pdf.name} onRemove={media.clearPdf} />
          ) : null}

          <Field
            label="Design Name/Number"
            required
            value={name}
            onChangeText={text => {
              setName(text);
              setNameError('');
            }}
            error={nameError}
            autoCapitalize="characters"
          />
          <Field
            label="Sales Price"
            value={salesPrice}
            onChangeText={text => setSalesPrice(decimalOnly(text))}
            keyboardType="decimal-pad"
          />
          <Field
            label="Description"
            value={description}
            onChangeText={setDescription}
            multiline
          />

          {categoryRows.rows.map(row => (
            <CategoryPriceRow
              key={row.categoryId}
              name={categoryName(row.categoryId)}
              price={row.price}
              onChangePrice={text =>
                categoryRows.setPrice(row.categoryId, text)
              }
              onRemove={() => categoryRows.remove(row.categoryId)}
            />
          ))}
          <AddCategoryTypeButton
            onPress={() =>
              navigation.navigate('Categories', {
                selectedIds: categoryRows.rows.map(r => r.categoryId),
              })
            }
          />

          <Field
            label="Design Tags"
            value={tags.input}
            onChangeText={tags.onChangeText}
            onSubmitEditing={() => tags.commit(tags.input)}
            onBlur={() => tags.commit(tags.input)}
            returnKeyType="done"
            autoCapitalize="none"
          />
          <TagChips tags={tags.tags} onRemove={tags.remove} />
        </View>

        <VideoCard
          hasVideo={!!media.videoUri}
          onPick={media.pickVideo}
          onRemove={media.clearVideo}
        />

        <AdditionalDetailSection
          details={details}
          onChange={updateDetail}
          hasRecipe={!!recipe}
          hasNote={!!note}
          onOpenRecipe={() =>
            navigation.navigate('TextPage', { kind: 'recipe', value: recipe })
          }
          onOpenNote={() =>
            navigation.navigate('TextPage', { kind: 'note', value: note })
          }
        />
      </ScrollView>

      <BottomButton
        label={saving ? 'SAVING...' : 'SAVE DESIGN'}
        onPress={save}
        disabled={saving}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { paddingBottom: 24 },
  form: {
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    paddingTop: 30,
    paddingBottom: 16,
  },
});
