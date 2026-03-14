# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_03_14_065709) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "movies", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "created_at", null: false
    t.text "description"
    t.string "name", null: false
    t.datetime "updated_at", null: false
  end

  create_table "show_formats", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "format_name", null: false
    t.uuid "movie_id", null: false
    t.uuid "theater_id", null: false
    t.datetime "updated_at", null: false
    t.index ["movie_id"], name: "index_show_formats_on_movie_id"
    t.index ["theater_id", "movie_id"], name: "index_show_formats_on_theater_id_and_movie_id"
    t.index ["theater_id"], name: "index_show_formats_on_theater_id"
  end

  create_table "showtimes", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "created_at", null: false
    t.datetime "end_time", null: false
    t.uuid "movie_id", null: false
    t.uuid "show_format_id", null: false
    t.datetime "start_time", null: false
    t.uuid "theater_id", null: false
    t.datetime "updated_at", null: false
    t.index ["movie_id", "start_time"], name: "index_showtimes_on_movie_id_and_start_time"
    t.index ["movie_id"], name: "index_showtimes_on_movie_id"
    t.index ["show_format_id"], name: "index_showtimes_on_show_format_id"
    t.index ["theater_id", "start_time"], name: "index_showtimes_on_theater_id_and_start_time"
    t.index ["theater_id"], name: "index_showtimes_on_theater_id"
  end

  create_table "theaters", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "name", null: false
    t.string "prefecture", null: false
    t.datetime "updated_at", null: false
    t.index ["prefecture"], name: "index_theaters_on_prefecture"
  end

  add_foreign_key "show_formats", "movies"
  add_foreign_key "show_formats", "theaters"
  add_foreign_key "showtimes", "movies"
  add_foreign_key "showtimes", "show_formats"
  add_foreign_key "showtimes", "theaters"
end
