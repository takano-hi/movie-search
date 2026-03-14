class AddDetailUrlToShowtimes < ActiveRecord::Migration[8.1]
  def change
    add_column :showtimes, :url, :string, null: false
  end
end
