package com.prem.fitnessbudget.workout.config;

import com.prem.fitnessbudget.workout.dto.request.UpsertExerciseRequest;
import com.prem.fitnessbudget.workout.enums.DifficultyLevel;
import com.prem.fitnessbudget.workout.enums.ExerciseCategory;
import com.prem.fitnessbudget.workout.service.ExerciseService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Slf4j
@Component
@RequiredArgsConstructor
public class ExerciseDataSeeder implements ApplicationRunner {

    private final ExerciseService exerciseService;

    @Override
    public void run(ApplicationArguments args) {
        var systemAdmin = new UsernamePasswordAuthenticationToken(
                "system-seeder",
                null,
                List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))
        );
        SecurityContextHolder.getContext().setAuthentication(systemAdmin);

        try {
            Set<String> existingNames = exerciseService.getAllExercises()
                    .stream()
                    .map(ex -> ex.name().trim().toLowerCase())
                    .collect(Collectors.toSet());

            List<UpsertExerciseRequest> defaults = List.of(
                    // STRENGTH — Chest & Triceps
                    new UpsertExerciseRequest(
                            "Barbell Bench Press",
                            "Lie flat on a bench, lower the bar to mid-chest with control, and press back up.",
                            ExerciseCategory.STRENGTH,
                            "Chest, Triceps, Front Delts",
                            "Barbell, Flat Bench",
                            DifficultyLevel.INTERMEDIATE
                    ),
                    new UpsertExerciseRequest(
                            "Incline Dumbbell Press",
                            "Press dumbbells upward on a 30-degree incline bench to target upper chest.",
                            ExerciseCategory.STRENGTH,
                            "Upper Chest, Shoulders",
                            "Dumbbells, Incline Bench",
                            DifficultyLevel.INTERMEDIATE
                    ),
                    new UpsertExerciseRequest(
                            "Push-Ups",
                            "Keep your core braced and body in a straight line; lower chest near the floor and push up.",
                            ExerciseCategory.STRENGTH,
                            "Chest, Triceps, Core",
                            "Bodyweight",
                            DifficultyLevel.BEGINNER
                    ),
                    new UpsertExerciseRequest(
                            "Tricep Rope Pushdown",
                            "Keep elbows pinned to your sides and extend forearms downward until arms lock out.",
                            ExerciseCategory.STRENGTH,
                            "Triceps",
                            "Cable Machine, Rope Attachment",
                            DifficultyLevel.BEGINNER
                    ),

                    // STRENGTH — Back & Biceps
                    new UpsertExerciseRequest(
                            "Pull-Ups",
                            "Grip the bar slightly wider than shoulder-width and pull your chin above the bar.",
                            ExerciseCategory.STRENGTH,
                            "Lats, Upper Back, Biceps",
                            "Pull-Up Bar",
                            DifficultyLevel.INTERMEDIATE
                    ),
                    new UpsertExerciseRequest(
                            "Lat Pulldown",
                            "Pull the bar down toward your upper chest while squeezing your shoulder blades together.",
                            ExerciseCategory.STRENGTH,
                            "Lats, Upper Back",
                            "Cable Machine",
                            DifficultyLevel.BEGINNER
                    ),
                    new UpsertExerciseRequest(
                            "Barbell Bent-Over Row",
                            "Hinge at the hips with a neutral spine and row the barbell toward your lower ribcage.",
                            ExerciseCategory.STRENGTH,
                            "Mid Back, Lats, Rear Delts",
                            "Barbell",
                            DifficultyLevel.INTERMEDIATE
                    ),
                    new UpsertExerciseRequest(
                            "Dumbbell Bicep Curl",
                            "Curl dumbbells upward with palms facing forward while keeping elbows steady.",
                            ExerciseCategory.STRENGTH,
                            "Biceps",
                            "Dumbbells",
                            DifficultyLevel.BEGINNER
                    ),

                    // STRENGTH — Legs & Shoulders
                    new UpsertExerciseRequest(
                            "Barbell Back Squat",
                            "Descend until thighs are at least parallel to the floor, then drive up through mid-foot.",
                            ExerciseCategory.STRENGTH,
                            "Quadriceps, Glutes, Core",
                            "Barbell, Squat Rack",
                            DifficultyLevel.INTERMEDIATE
                    ),
                    new UpsertExerciseRequest(
                            "Conventional Deadlift",
                            "Brace your core, keep the bar close to your shins, and lock out by driving hips forward.",
                            ExerciseCategory.STRENGTH,
                            "Hamstrings, Glutes, Lower Back",
                            "Barbell",
                            DifficultyLevel.ADVANCED
                    ),
                    new UpsertExerciseRequest(
                            "Walking Lunges",
                            "Step forward into a 90-degree knee bend on both legs and alternate sides.",
                            ExerciseCategory.STRENGTH,
                            "Quadriceps, Glutes",
                            "Dumbbells or Bodyweight",
                            DifficultyLevel.BEGINNER
                    ),
                    new UpsertExerciseRequest(
                            "Overhead Dumbbell Press",
                            "Press dumbbells overhead from shoulder height without arching your lower back.",
                            ExerciseCategory.STRENGTH,
                            "Shoulders, Triceps",
                            "Dumbbells",
                            DifficultyLevel.INTERMEDIATE
                    ),
                    new UpsertExerciseRequest(
                            "Dumbbell Lateral Raise",
                            "Raise dumbbells out to shoulder height with a slight bend in the elbows.",
                            ExerciseCategory.STRENGTH,
                            "Side Delts",
                            "Dumbbells",
                            DifficultyLevel.BEGINNER
                    ),
                    new UpsertExerciseRequest(
                            "Forearm Plank",
                            "Hold a straight line from head to heels while engaging glutes and abs.",
                            ExerciseCategory.STRENGTH,
                            "Core",
                            "Bodyweight",
                            DifficultyLevel.BEGINNER
                    ),

                    // CARDIO
                    new UpsertExerciseRequest(
                            "Treadmill Running",
                            "Steady-state or interval running at your target pace and incline.",
                            ExerciseCategory.CARDIO,
                            "Full Body, Legs",
                            "Treadmill",
                            DifficultyLevel.BEGINNER
                    ),
                    new UpsertExerciseRequest(
                            "Outdoor Cycling",
                            "Sustained cycling session to build aerobic endurance and leg stamina.",
                            ExerciseCategory.CARDIO,
                            "Quadriceps, Calves, Cardiovascular",
                            "Bicycle",
                            DifficultyLevel.BEGINNER
                    ),
                    new UpsertExerciseRequest(
                            "Jump Rope",
                            "Light, quick hops on the balls of your feet keeping wrists close to your sides.",
                            ExerciseCategory.CARDIO,
                            "Calves, Shoulders, Cardiovascular",
                            "Jump Rope",
                            DifficultyLevel.INTERMEDIATE
                    ),
                    new UpsertExerciseRequest(
                            "Rowing Machine",
                            "Drive with the legs first, lean slightly back, and finish by pulling the handle to your chest.",
                            ExerciseCategory.CARDIO,
                            "Back, Legs, Core",
                            "Rowing Machine",
                            DifficultyLevel.INTERMEDIATE
                    ),

                    // FLEXIBILITY
                    new UpsertExerciseRequest(
                            "Surya Namaskar (Sun Salutation)",
                            "Flow through the 12-pose sequence smoothly, matching breath to movement.",
                            ExerciseCategory.FLEXIBILITY,
                            "Full Body, Spine, Hamstrings",
                            "Yoga Mat",
                            DifficultyLevel.BEGINNER
                    ),
                    new UpsertExerciseRequest(
                            "Hip Flexor & Hamstring Stretch",
                            "Hold static lunging and seated stretches for 30 to 45 seconds per side.",
                            ExerciseCategory.FLEXIBILITY,
                            "Hips, Hamstrings",
                            "Yoga Mat",
                            DifficultyLevel.BEGINNER
                    ),

                    // BALANCE
                    new UpsertExerciseRequest(
                            "Single-Leg Romanian Deadlift",
                            "Hinge forward on one leg while extending the opposite leg back to challenge stability.",
                            ExerciseCategory.BALANCE,
                            "Hamstrings, Glutes, Core",
                            "Dumbbell or Bodyweight",
                            DifficultyLevel.INTERMEDIATE
                    ),
                    new UpsertExerciseRequest(
                            "Tree Pose (Vrikshasana)",
                            "Balance on one foot with the opposite sole resting against your calf or inner thigh.",
                            ExerciseCategory.BALANCE,
                            "Ankles, Core, Hips",
                            "Yoga Mat",
                            DifficultyLevel.BEGINNER
                    ),

                    // SPORTS
                    new UpsertExerciseRequest(
                            "Badminton Singles / Doubles",
                            "High-intensity court session focusing on footwork, agility, and rallies.",
                            ExerciseCategory.SPORTS,
                            "Full Body, Legs, Shoulders",
                            "Badminton Racket, Shuttlecock",
                            DifficultyLevel.INTERMEDIATE
                    ),
                    new UpsertExerciseRequest(
                            "Swimming Freestyle",
                            "Continuous lap swimming with rhythmic bilateral breathing.",
                            ExerciseCategory.SPORTS,
                            "Full Body, Lats, Shoulders",
                            "Swimming Pool",
                            DifficultyLevel.INTERMEDIATE
                    )
            );

            int inserted = 0;
            for (UpsertExerciseRequest req : defaults) {
                if (!existingNames.contains(req.name().trim().toLowerCase())) {
                    exerciseService.createExercise(req);
                    inserted++;
                }
            }

            if (inserted > 0) {
                log.info("Seeded {} default exercises into the catalog.", inserted);
            }
        } finally {
            SecurityContextHolder.clearContext();
        }
    }
}