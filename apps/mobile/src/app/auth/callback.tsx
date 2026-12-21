import { Redirect } from 'expo-router';

// Google sign-in returns here. The in-app browser sheet normally takes the URL itself, so this
// screen only shows if iOS opens the app link directly; the root layout then routes onward.
export default function OAuthCallback() {
  return <Redirect href="/" />;
}
