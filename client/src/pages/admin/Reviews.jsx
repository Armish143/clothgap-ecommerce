import { FiTrash2 } from 'react-icons/fi';
import * as api from '../../api.js';
import { DataTable, PageHeader } from '../../components/AdminUI.jsx';
import { Stars } from '../../components/ProductCard.jsx';
import useList from '../../hooks/useList.js';
import { formatDate } from '../../utils.js';

export default function Reviews() {
  const { rows, setRows, loading, error, setError, reload } = useList(api.fetchReviews);

  const changeStatus = async (review, status) => {
    try {
      const res = await api.updateReviewStatus(review._id, status);
      setRows((prev) => prev.map((r) => (r._id === review._id ? res.data : r)));
      setError('');
    } catch (err) {
      setError(api.errorMessage(err));
    }
  };

  const remove = async (review) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await api.deleteReview(review._id);
      await reload();
    } catch (err) {
      setError(api.errorMessage(err));
    }
  };

  return (
    <>
      <PageHeader title="Reviews" subtitle="Hide a review by setting it to rejected. Ratings update automatically." />

      <DataTable
        loading={loading}
        error={error}
        empty={rows.length === 0}
        columns={['Product', 'Customer', 'Rating', 'Comment', 'Date', 'Status', '']}
      >
        {rows.map((review) => (
          <tr key={review._id}>
            <td>
              <strong>{review.product?.name || 'Deleted product'}</strong>
            </td>
            <td>{review.user?.name || 'Deleted user'}</td>
            <td>
              <Stars value={review.rating} />
            </td>
            <td className="cell-comment">{review.comment || <span className="muted">No comment</span>}</td>
            <td className="nowrap">{formatDate(review.createdAt)}</td>
            <td>
              <select
                className={`status-select ${review.status === 'approved' ? 'status-delivered' : 'status-cancelled'}`}
                value={review.status}
                onChange={(e) => changeStatus(review, e.target.value)}
                aria-label="Review status"
              >
                <option value="approved">approved</option>
                <option value="rejected">rejected</option>
              </select>
            </td>
            <td className="right">
              <button className="icon-btn danger" onClick={() => remove(review)} aria-label="Delete review">
                <FiTrash2 />
              </button>
            </td>
          </tr>
        ))}
      </DataTable>
    </>
  );
}
