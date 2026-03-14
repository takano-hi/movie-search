class Showtime < ApplicationRecord
  belongs_to :theater
  belongs_to :movie
  belongs_to :show_format
end
