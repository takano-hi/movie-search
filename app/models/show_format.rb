class ShowFormat < ApplicationRecord
  belongs_to :theater
  belongs_to :movie

  validates :format_name, presence: true
  validates :format_name, uniqueness: { scope: [:theater_id, :movie_id] }
end
