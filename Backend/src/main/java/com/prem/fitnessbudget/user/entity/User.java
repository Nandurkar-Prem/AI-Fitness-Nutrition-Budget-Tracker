package com.prem.fitnessbudget.user.entity;

import com.prem.fitnessbudget.profile.entity.UserProfile;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;//Primary Key

    private String name;

    private String email;

    private String password;

    @OneToOne(mappedBy = "user")//One to One relationship with the UserProfile Entity
    private UserProfile userProfile;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @PrePersist//Execute this method immediately before a new entity is inserted into the database.
    protected void onCreate(){
        createdAt = LocalDateTime.now();//Set the current Date and Time in the field
        updatedAt = LocalDateTime.now();//Set the current Date and Time in the field
    }

    @PreUpdate//Executes this method immediately before an existing entity is updated in the database.
    protected void onUpdate(){
        updatedAt = LocalDateTime.now();//Update the Date and Time when the user updated information
    }

}
