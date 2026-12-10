
-- ============================================
-- V5: Create Workouts Table
-- ============================================

CREATE TABLE workouts (

                          id BIGINT NOT NULL AUTO_INCREMENT,

                          user_id BIGINT NOT NULL,

                          workout_date DATE NOT NULL,

                          start_time TIME,

                          end_time TIME,

                          duration_minutes INT,

                          notes VARCHAR(500),

                          created_at DATETIME(6) NOT NULL,

                          updated_at DATETIME(6) NOT NULL,

                          PRIMARY KEY (id),

                          CONSTRAINT fk_workouts_user
                              FOREIGN KEY (user_id)
                                  REFERENCES users(id)
                                  ON DELETE RESTRICT,

                          INDEX idx_workouts_user_date (user_id, workout_date)

) ENGINE=InnoDB;


-- ============================================
-- V5: Create Exercises Table
-- ============================================

CREATE TABLE exercises (

                           id BIGINT NOT NULL AUTO_INCREMENT,

                           name VARCHAR(150) NOT NULL,

                           description TEXT,

                           category VARCHAR(50) NOT NULL,

                           muscle_group VARCHAR(100),

                           equipment VARCHAR(100),

                           difficulty_level VARCHAR(30),

                           active BOOLEAN NOT NULL,

                           created_at DATETIME(6) NOT NULL,

                           updated_at DATETIME(6) NOT NULL,

                           PRIMARY KEY (id),

                           INDEX idx_exercises_category (category),

                           INDEX idx_exercises_active (active)

) ENGINE=InnoDB;


-- ============================================
-- V5: Create Workout Exercises Table
-- ============================================

CREATE TABLE workout_exercises (

                                   id BIGINT NOT NULL AUTO_INCREMENT,

                                   workout_id BIGINT NOT NULL,

                                   exercise_id BIGINT NOT NULL,

                                   display_order INT NOT NULL,

                                   notes TEXT,

                                   created_at DATETIME(6) NOT NULL,

                                   updated_at DATETIME(6) NOT NULL,

                                   PRIMARY KEY (id),

                                   CONSTRAINT fk_workout_exercises_workout
                                       FOREIGN KEY (workout_id)
                                           REFERENCES workouts(id)
                                           ON DELETE CASCADE,

                                   CONSTRAINT fk_workout_exercises_exercise
                                       FOREIGN KEY (exercise_id)
                                           REFERENCES exercises(id)
                                           ON DELETE RESTRICT,

                                   INDEX idx_workout_exercises_workout_id (workout_id),

                                   INDEX idx_workout_exercises_exercise_id (exercise_id)

) ENGINE=InnoDB;


-- ============================================
-- V5: Create Workout Sets Table
-- ============================================

CREATE TABLE workout_sets (

                              id BIGINT NOT NULL AUTO_INCREMENT,

                              workout_exercise_id BIGINT NOT NULL,

                              set_number INT NOT NULL,

                              repetitions INT,

                              weight DECIMAL(8,2),

                              duration_seconds INT,

                              distance DECIMAL(10,2),

                              notes VARCHAR(500),

                              created_at DATETIME(6) NOT NULL,

                              updated_at DATETIME(6) NOT NULL,

                              PRIMARY KEY (id),

                              CONSTRAINT fk_workout_sets_workout_exercise
                                  FOREIGN KEY (workout_exercise_id)
                                      REFERENCES workout_exercises(id)
                                      ON DELETE CASCADE,

                              CONSTRAINT uk_workout_sets_exercise_set_number
                                  UNIQUE (workout_exercise_id, set_number),

                              INDEX idx_workout_sets_workout_exercise_id (workout_exercise_id)

) ENGINE=InnoDB;
