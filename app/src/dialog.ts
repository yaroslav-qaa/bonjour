import { Alert, Platform } from 'react-native';

// Alert.alert does nothing in a browser, so the web version uses the browser's own dialogs.

/** A yes/no question; onOk runs only if the person confirms. */
export function ask(title: string, message: string, okLabel: string, onOk: () => void) {
  if (Platform.OS === 'web') {
    if (globalThis.confirm?.(title + '\n\n' + message)) onOk();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Отмена', style: 'cancel' },
    { text: okLabel, style: 'destructive', onPress: onOk },
  ]);
}

/** A message with an OK button. */
export function tell(title: string, message = '') {
  if (Platform.OS === 'web') globalThis.alert?.(message ? title + '\n\n' + message : title);
  else Alert.alert(title, message);
}
