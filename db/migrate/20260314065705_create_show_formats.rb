class CreateShowFormats < ActiveRecord::Migration[8.1]
  def change
    create_table :show_formats, id: :uuid do |t|
      t.references :theater, null: false, foreign_key: true, type: :uuid
      t.references :movie, null: false, foreign_key: true, type: :uuid
      t.string :format_name, null: false

      t.timestamps
    end

    add_index :show_formats, [:theater_id, :movie_id]
  end
end
