import { Alert, Linking } from 'react-native';

/**
 * Opens another Sentinel product's app by its URL scheme. iOS only answers canOpenURL for
 * schemes listed in LSApplicationQueriesSchemes (app.json), so this just tries to open it.
 */
export async function openApp(url: string, appName: string): Promise<void> {
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert(`${appName} isn't installed`, `Install ${appName} from the App Store to open it.`);
  }
}
