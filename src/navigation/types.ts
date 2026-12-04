export type CatalogStackParamList = {
  CatalogList: undefined;
  AddDesign:
    | {
        // Values handed back from the sub-pages (merged into the form).
        categoryIds?: string[];
        recipe?: string;
        note?: string;
      }
    | undefined;
  DesignDetail: { designId: string };
  Categories: { selectedIds: string[] };
  TextPage: { kind: 'recipe' | 'note'; value: string };
};
