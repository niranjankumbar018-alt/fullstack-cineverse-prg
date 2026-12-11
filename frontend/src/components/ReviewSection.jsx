import { useState } from 'react';
import { Edit3, MessageSquare, Send, Star, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import {
  createReview,
  deleteReview,
  updateReview,
} from '../services/reviewService';
import { formatFullDate } from '../assets/constants';
import StarRating from './StarRating';
import EmptyState from './EmptyState';

const ReviewSection = ({
  movieId,
  averageRating = 0,
  totalReviews = 0,
  reviews = [],
  onReviewsChanged,
}) => {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const toast = useToast();

  const existingUserReview = reviews.find(
    (rev) => rev.userId?._id === user?._id
  );

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim() || comment.trim().length < 3) {
      toast.error('Please write at least 3 characters for your review.');
      return;
    }

    setSubmitting(true);
    try {
      await createReview({
        movieId,
        rating,
        comment: comment.trim(),
      });
      toast.success('Thank you! Your review has been published.');
      setComment('');
      setRating(5);
      await onReviewsChanged();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (review) => {
    setEditingId(review._id);
    setEditRating(review.rating);
    setEditComment(review.comment);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editComment.trim() || editComment.trim().length < 3) {
      toast.error('Review comment must be at least 3 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await updateReview(editingId, {
        rating: editRating,
        comment: editComment.trim(),
      });
      toast.success('Review updated successfully.');
      setEditingId(null);
      await onReviewsChanged();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId) => {
    try {
      await deleteReview(reviewId);
      toast.info('Review deleted.');
      await onReviewsChanged();
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <section className="section-block">
      <div className="container">
        <div className="section-header">
          <div className="section-title-group">
            <span className="section-kicker">Community Voices</span>
            <h2 className="section-title">
              <MessageSquare size={22} color="#a855f7" />
              Ratings & Reviews ({totalReviews})
            </h2>
          </div>
          <div className="imdb-badge" style={{ fontSize: '1rem', padding: '0.45rem 0.9rem' }}>
            <Star size={16} fill="currentColor" />
            {averageRating ? averageRating.toFixed(1) : '0.0'} / 5 Average
          </div>
        </div>

        <div className="reviews-layout">
          {/* Left Panel: Write Review */}
          <div className="surface-card">
            <h3 style={{ marginBottom: '0.5rem' }}>Rate & Review</h3>
            {!isAuthenticated ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.75rem' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                  Sign in to share your rating and review with the CineVerse community.
                </p>
                <Link to="/login" className="btn btn-primary">
                  Sign In to Review
                </Link>
              </div>
            ) : existingUserReview ? (
              <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                  You have already rated this movie <strong>{existingUserReview.rating} ★</strong>.
                  You can edit or delete your review from the list.
                </p>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => startEdit(existingUserReview)}
                >
                  <Edit3 size={15} /> Edit My Review
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.75rem' }}
              >
                <div className="form-group">
                  <label className="form-label">Your Star Rating</label>
                  <StarRating value={rating} onChange={setRating} size={24} showLabel />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="review-comment">
                    Your Review
                  </label>
                  <textarea
                    id="review-comment"
                    className="form-textarea"
                    rows={4}
                    placeholder="What stood out about the story, cinematography, or performances?"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  <Send size={16} />
                  {submitting ? 'Publishing...' : 'Publish Review'}
                </button>
              </form>
            )}
          </div>

          {/* Right Panel: Review List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {reviews.length === 0 ? (
              <EmptyState
                icon={MessageSquare}
                title="No reviews yet"
                description="Be the first viewer to rate this film and share your perspective."
              />
            ) : (
              reviews.map((review) => {
                const isOwner = user?._id && review.userId?._id === user._id;
                const canDelete = isOwner || isAdmin;
                const isEditing = editingId === review._id;

                return (
                  <article key={review._id} className="review-card">
                    <div className="review-header">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span className="user-avatar-sm">
                          {review.userId?.name?.charAt(0).toUpperCase() || 'U'}
                        </span>
                        <div>
                          <strong style={{ display: 'block', fontSize: '0.96rem' }}>
                            {review.userId?.name || 'CineVerse Member'}
                          </strong>
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {formatFullDate(review.createdAt)}
                          </span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {!isEditing && <StarRating value={review.rating} size={16} />}
                        {isOwner && !isEditing && (
                          <button
                            type="button"
                            className="btn btn-sm btn-secondary"
                            onClick={() => startEdit(review)}
                            title="Edit review"
                          >
                            <Edit3 size={14} />
                          </button>
                        )}
                        {canDelete && !isEditing && (
                          <button
                            type="button"
                            className="btn btn-sm btn-danger"
                            onClick={() => handleDelete(review._id)}
                            title="Delete review"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>

                    {isEditing ? (
                      <form
                        onSubmit={handleUpdate}
                        style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}
                      >
                        <StarRating
                          value={editRating}
                          onChange={setEditRating}
                          size={22}
                          showLabel
                        />
                        <textarea
                          className="form-textarea"
                          rows={3}
                          value={editComment}
                          onChange={(e) => setEditComment(e.target.value)}
                          required
                        />
                        <div style={{ display: 'flex', gap: '0.6rem' }}>
                          <button
                            type="submit"
                            className="btn btn-sm btn-primary"
                            disabled={submitting}
                          >
                            Save Changes
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-secondary"
                            onClick={() => setEditingId(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                        {review.comment}
                      </p>
                    )}
                  </article>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ReviewSection;
