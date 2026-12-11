import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { SettingPanelDashboard } from './SettingPanelDashboard';

export function SettingPanelPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;
  return <SettingPanelDashboard onLogout={() => { void logout().then(() => navigate('/')).catch(() => window.alert('Не удалось выйти. Повторите попытку.')); }} adminUsername={user.login} adminRoleLabel="Администратор" />;
}
