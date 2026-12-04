import React from 'react';
import { Alert, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import TestRenderer, { act } from 'react-test-renderer';
import { useCountdown } from '../src/hooks/useCountdown';
import { useSearch } from '../src/hooks/useSearch';
import { useSelection } from '../src/hooks/useSelection';
import { useStoredList } from '../src/hooks/useStoredList';
import { useTimeout } from '../src/hooks/useTimeout';
import { createRequiredContext } from '../src/utils/createRequiredContext';

/** Runs a hook and exposes its latest result. */
function renderHook<T>(hook: () => T) {
  const result = { current: undefined as unknown as T };
  function Probe() {
    result.current = hook();
    return null;
  }
  let renderer!: TestRenderer.ReactTestRenderer;
  act(() => {
    renderer = TestRenderer.create(<Probe />);
  });
  return { result, unmount: () => act(() => renderer.unmount()) };
}

describe('useCountdown', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('counts down, finishes and restarts', () => {
    const { result } = renderHook(() => useCountdown(2));
    expect(result.current.secondsLeft).toBe(2);
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(result.current.secondsLeft).toBe(1);
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(result.current.isDone).toBe(true);
    act(() => result.current.restart());
    expect(result.current.secondsLeft).toBe(2);
  });
});

describe('useTimeout', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('runs the callback after the delay', () => {
    const fn = jest.fn();
    const { result } = renderHook(() => useTimeout());
    result.current(fn, 500);
    jest.advanceTimersByTime(499);
    expect(fn).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('cancels pending callbacks on unmount', () => {
    const fn = jest.fn();
    const { result, unmount } = renderHook(() => useTimeout());
    result.current(fn, 500);
    unmount();
    jest.advanceTimersByTime(1000);
    expect(fn).not.toHaveBeenCalled();
  });
});

describe('useSearch', () => {
  const text = (s: string) => [s];

  it('filters by query and clears', () => {
    const items = ['Red saree', 'Blue kurta'];
    const { result } = renderHook(() => useSearch(items, text));
    expect(result.current.results).toEqual(items);
    act(() => result.current.setQuery('kurta'));
    expect(result.current.results).toEqual(['Blue kurta']);
    act(() => result.current.clear());
    expect(result.current.results).toEqual(items);
  });
});

describe('useSelection', () => {
  it('toggles items on and off', () => {
    const { result } = renderHook(() => useSelection<string>(['a']));
    expect(result.current.isSelected('a')).toBe(true);
    act(() => result.current.toggle('b'));
    expect(result.current.selected).toEqual(['a', 'b']);
    act(() => result.current.toggle('a'));
    expect(result.current.selected).toEqual(['b']);
    expect(result.current.hasSelection).toBe(true);
  });
});

describe('useStoredList', () => {
  beforeEach(() => AsyncStorage.clear());

  it('loads, updates and persists the list', async () => {
    await AsyncStorage.setItem('list', JSON.stringify([1]));
    const { result } = renderHook(() => useStoredList<number>('list'));
    await act(async () => {});
    expect(result.current.ready).toBe(true);
    expect(result.current.items).toEqual([1]);

    await act(async () => {
      await result.current.update(c => [...c, 2]);
      await result.current.update(c => [...c, 3]);
    });
    expect(result.current.items).toEqual([1, 2, 3]);
    expect(JSON.parse((await AsyncStorage.getItem('list')) as string)).toEqual([
      1, 2, 3,
    ]);
  });
});

describe('createRequiredContext', () => {
  const [Provider, useValue] = createRequiredContext<string>('Thing');

  it('throws a clear error outside the provider', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderHook(() => useValue())).toThrow(
      'useThing must be used inside ThingProvider',
    );
    spy.mockRestore();
  });

  it('returns the provided value', () => {
    function Show() {
      return <Text>{useValue()}</Text>;
    }
    let renderer!: TestRenderer.ReactTestRenderer;
    act(() => {
      renderer = TestRenderer.create(
        <Provider value="hello">
          <Show />
        </Provider>,
      );
    });
    expect(renderer.root.findByType(Text).props.children).toBe('hello');
  });
});

describe('useSaveAndLeave', () => {
  const mockGoBack = jest.fn();
  jest.mock('@react-navigation/native', () => ({
    useNavigation: () => ({ goBack: mockGoBack }),
  }));
  const { useSaveAndLeave } = require('../src/hooks/useSaveAndLeave');

  beforeEach(() => mockGoBack.mockClear());

  it('leaves the screen after a successful save, once', async () => {
    const allow = jest.fn();
    const action = jest.fn(async () => {});
    const { result } = renderHook(() => useSaveAndLeave(allow));
    await act(async () => {
      await result.current.save(action);
    });
    expect(action).toHaveBeenCalledTimes(1);
    expect(allow).toHaveBeenCalled();
    expect(mockGoBack).toHaveBeenCalledTimes(1);
  });

  it('stays, re-enables the form and alerts when saving fails', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const allow = jest.fn();
    const { result } = renderHook(() => useSaveAndLeave(allow));
    await act(async () => {
      await result.current.save(async () => {
        throw new Error('disk full');
      });
    });
    expect(result.current.saving).toBe(false);
    expect(allow).not.toHaveBeenCalled();
    expect(mockGoBack).not.toHaveBeenCalled();
    expect(alert).toHaveBeenCalledWith('Could not save', expect.any(String));
    alert.mockRestore();
  });
});
