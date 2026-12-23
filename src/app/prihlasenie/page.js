import AuthForm from '@/components/AuthForm';
import { getT } from '@/lib/locale';

export const generateMetadata = async () => ({ title: (await getT())('auth.signin') });
export default function SignInPage() {
  return <AuthForm />;
}
