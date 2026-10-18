package com.prem.fitnessbudget.profile.entity;

import com.prem.fitnessbudget.profile.enums.ActivityLevel;
import com.prem.fitnessbudget.profile.enums.DietType;
import com.prem.fitnessbudget.profile.enums.FitnessGoal;
import com.prem.fitnessbudget.profile.enums.Gender;
import com.prem.fitnessbudget.user.entity.User;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "user_profiles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UserProfile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;//Primary Key

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;//Foreign Key taken from the User Entity

    private Integer age;

    @Enumerated(EnumType.STRING)
    private Gender gender;

    private Double height;

    private Double weight;

    @Enumerated(EnumType.STRING)//Enum Data Type used to input fixed predefined values by creating a set
    //of predefined objects inside the enum class as here we are using Gender
    //We have fixed set of objects (MALE, FEMALE, OTHER)
    private ActivityLevel activityLevel;

    @Enumerated(EnumType.STRING)
    private FitnessGoal fitnessGoal;

    @Enumerated(EnumType.STRING)
    private DietType dietType;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate(){
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate(){
        updatedAt = LocalDateTime.now();
    }
}
