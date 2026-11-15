import { FiTrash2 } from 'react-icons/fi';
import * as api from '../../api.js';
import { DataTable, PageHeader } from '../../components/AdminUI.jsx';
import { useAuth } from '../../context/contexts.js';
import useList from '../../hooks/useList.js';
import { formatDate } from '../../utils.js';

export default function Users() {
  const { user: me } = useAuth();
  const { rows, setRows, loading, error, setError, reload } = useList(api.fetchUsers);

  const changeRole = async (user, role) => {
    try {
      const res = await api.updateUserRole(user._id, role);
      setRows((prev) => prev.map((u) => (u._id === user._id ? res.data : u)));
      setError('');
    } catch (err) {
      setError(api.errorMessage(err));
    }
  };

  const remove = async (user) => {
    if (!window.confirm(`Delete the account of ${user.name}? This cannot be undone.`)) return;
    try {
      await api.deleteUser(user._id);
      await reload();
    } catch (err) {
      setError(api.errorMessage(err));
    }
  };

  return (
    <>
      <PageHeader title="Customers" subtitle={`${rows.length} account${rows.length === 1 ? '' : 's'}`} />

      <DataTable loading={loading} error={error} empty={rows.length === 0} columns={['Name', 'Email', 'Joined', 'Role', '']}>
        {rows.map((user) => {
          const isMe = user._id === me?.id;
          return (
            <tr key={user._id}>
              <td>
                <strong>{user.name}</strong>
                {isMe && <span className="muted small"> (you)</span>}
              </td>
              <td>{user.email}</td>
              <td>{formatDate(user.createdAt)}</td>
              <td>
                <select
                  value={user.role}
                  disabled={isMe}
                  onChange={(e) => changeRole(user, e.target.value)}
                  aria-label={`Role of ${user.name}`}
                >
                  <option value="user">Customer</option>
                  <option value="admin">Admin</option>
                </select>
              </td>
              <td className="right">
                {!isMe && (
                  <button className="icon-btn danger" onClick={() => remove(user)} aria-label={`Delete ${user.name}`}>
                    <FiTrash2 />
                  </button>
                )}
              </td>
            </tr>
          );
        })}
      </DataTable>
    </>
  );
}
