class Showtime < ApplicationRecord
  belongs_to :theater
  belongs_to :movie
  belongs_to :show_format

  validates :start_time, presence: true
  validates :end_time, presence: true
  validates :url, presence: true, format: { with: URI::DEFAULT_PARSER.make_regexp(%w[http https]) }
  validate :end_time_after_start_time

  private

  def end_time_after_start_time
    return if start_time.blank? || end_time.blank?

    errors.add(:end_time, :greater_than, count: :start_time) if end_time <= start_time
  end
end
