class CreateTheaters < ActiveRecord::Migration[8.1]
  def change
    create_table :theaters, id: :uuid do |t|
      t.string :prefecture, null: false
      t.string :name, null: false

      t.timestamps
    end

    add_index :theaters, :prefecture
  end
end
