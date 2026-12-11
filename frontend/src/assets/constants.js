export const GENRE_LIST = [
  'Sci-Fi',
  'Action',
  'Thriller',
  'Drama',
  'Crime',
  'Adventure',
  'Fantasy',
  'Animation',
  'Mystery',
  'Romance',
  'Horror',
  'Comedy',
];

export const formatDuration = (minutes) => {
  if (!minutes) return 'N/A';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
};

export const formatReleaseYear = (dateStr) => {
  if (!dateStr) return 'TBA';
  return new Date(dateStr).getFullYear();
};

export const formatFullDate = (dateStr) => {
  if (!dateStr) return 'TBA';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};
