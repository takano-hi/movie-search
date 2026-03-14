class CreateShowtimes < ActiveRecord::Migration[8.1]
  def change
    create_table :showtimes, id: :uuid do |t|
      t.references :theater, null: false, foreign_key: true, type: :uuid
      t.references :movie, null: false, foreign_key: true, type: :uuid
      t.references :show_format, null: false, foreign_key: true, type: :uuid
      t.datetime :start_time, null: false
      t.datetime :end_time, null: false

      t.timestamps
    end

    add_index :showtimes, [:theater_id, :start_time]
    add_index :showtimes, [:movie_id, :start_time]
  end
end
