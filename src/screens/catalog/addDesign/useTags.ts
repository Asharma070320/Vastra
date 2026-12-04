import { useCallback, useState } from 'react';
import { parseTags } from '../../../catalog/tags';

/** Tag chips plus the text being typed for the next one. */
export function useTags() {
  const [tags, setTags] = useState<string[]>([]);
  const [input, setInput] = useState('');

  const commit = useCallback((raw: string) => {
    setTags(current => parseTags(raw, current));
    setInput('');
  }, []);

  /** A comma or space finishes the tag(s) typed so far. */
  const onChangeText = useCallback(
    (text: string) => {
      if (/[,\s]/.test(text)) {
        commit(text);
      } else {
        setInput(text);
      }
    },
    [commit],
  );

  const remove = useCallback((tag: string) => {
    setTags(current => current.filter(t => t !== tag));
  }, []);

  /** All tags including whatever is still being typed. */
  const finalTags = () => parseTags(input, tags);

  return { tags, input, commit, onChangeText, remove, finalTags };
}
