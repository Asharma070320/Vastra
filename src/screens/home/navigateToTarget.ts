import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { moduleLabel } from '../../config/modules';
import type { DashboardTarget } from '../../dashboard/types';
import type { RootTabParamList } from '../../navigation/RootTabs';

/** Opens the page a dashboard card, alert or record points to. */
export function navigateToTarget(
  navigation: BottomTabNavigationProp<RootTabParamList>,
  target: DashboardTarget,
) {
  if ('tab' in target) {
    navigation.navigate(target.tab);
  } else {
    navigation.navigate('More', {
      screen: 'Module',
      params: { title: moduleLabel(target.module) },
    });
  }
}
