import { getAuthenticatedProfile } from "../lib/auth-session";
import { Footer } from "./Footer";

export async function FooterServer() {
  const profile = await getAuthenticatedProfile();
  return <Footer loggedIn={Boolean(profile)} />;
}
