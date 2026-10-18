package com.prem.fitnessbudget.profile.dto;

import com.prem.fitnessbudget.profile.enums.ActivityLevel;
import com.prem.fitnessbudget.profile.enums.DietType;
import com.prem.fitnessbudget.profile.enums.FitnessGoal;
import com.prem.fitnessbudget.profile.enums.Gender;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class UserProfileRequest {

    private Integer age;
    private Gender gender;
    private Double height;
    private Double weight;
    private ActivityLevel activityLevel;
    private FitnessGoal fitnessGoal;
    private DietType dietType;
}
