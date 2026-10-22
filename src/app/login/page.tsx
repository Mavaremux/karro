// Server Component wrapper — solo exporta dynamic y renderiza el componente cliente
export const dynamic = "force-dynamic";

import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return <LoginForm />;
}
